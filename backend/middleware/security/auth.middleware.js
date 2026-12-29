const AuthUtils = require('../../utils/security/auth.utils');
const AuditUtils = require('../../utils/security/audit.utils');
const securityConfig = require('../../config/security.config');

class AuthMiddleware {
  /**
   * Verify JWT token middleware
   */
  static authenticateToken() {
    return async (req, res, next) => {
      try {
        // Get token from header
        const authHeader = req.headers.authorization;
        const token = AuthUtils.extractBearerToken(authHeader);
        
        if (!token) {
          await AuditUtils.logAuthEvent('auth_missing_token', {
            success: false,
            reason: 'No token provided'
          }, req);
          
          return res.status(401).json({
            success: false,
            error: 'Authentication required'
          });
        }
        
        // Verify token
        const decoded = AuthUtils.verifyAccessToken(token);
        
        if (!decoded) {
          await AuditUtils.logAuthEvent('auth_invalid_token', {
            success: false,
            reason: 'Invalid or expired token'
          }, req);
          
          return res.status(401).json({
            success: false,
            error: 'Invalid or expired token'
          });
        }
        
        // Check token blacklist (for logout)
        if (await this.isTokenBlacklisted(token)) {
          await AuditUtils.logAuthEvent('auth_blacklisted_token', {
            success: false,
            reason: 'Token has been revoked'
          }, req);
          
          return res.status(401).json({
            success: false,
            error: 'Token has been revoked'
          });
        }
        
        // Attach user to request
        req.user = decoded;
        req.token = token;
        
        // Log successful authentication
        await AuditUtils.logAuthEvent('auth_success', {
          success: true,
          userId: decoded.id
        }, req);
        
        next();
      } catch (error) {
        console.error('Authentication error:', error);
        
        await AuditUtils.logAuthEvent('auth_error', {
          success: false,
          error: error.message
        }, req);
        
        return res.status(500).json({
          success: false,
          error: 'Authentication failed'
        });
      }
    };
  }

  /**
   * Verify refresh token
   */
  static authenticateRefreshToken() {
    return async (req, res, next) => {
      try {
        const refreshToken = req.body.refreshToken || req.cookies.refreshToken;
        
        if (!refreshToken) {
          return res.status(401).json({
            success: false,
            error: 'Refresh token required'
          });
        }
        
        // Verify refresh token
        const decoded = AuthUtils.verifyRefreshToken(refreshToken);
        
        if (!decoded) {
          await AuditUtils.logAuthEvent('auth_invalid_refresh', {
            success: false,
            reason: 'Invalid refresh token'
          }, req);
          
          return res.status(401).json({
            success: false,
            error: 'Invalid refresh token'
          });
        }
        
        req.user = decoded;
        req.refreshToken = refreshToken;
        
        next();
      } catch (error) {
        console.error('Refresh token error:', error);
        
        return res.status(401).json({
          success: false,
          error: 'Refresh token validation failed'
        });
      }
    };
  }

  /**
   * Check user roles/permissions
   */
  static authorize(...allowedRoles) {
    return async (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }
      
      const userRole = req.user.role;
      
      if (!allowedRoles.includes(userRole)) {
        await AuditUtils.logAuthEvent('auth_forbidden', {
          success: false,
          userId: req.user.id,
          userRole,
          requiredRoles: allowedRoles,
          reason: 'Insufficient permissions'
        }, req);
        
        return res.status(403).json({
          success: false,
          error: 'Insufficient permissions'
        });
      }
      
      next();
    };
  }

  /**
   * Check specific permissions
   */
  static requirePermission(permission) {
    return async (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }
      
      const userPermissions = req.user.permissions || [];
      
      if (!userPermissions.includes(permission)) {
        await AuditUtils.logAuthEvent('auth_permission_denied', {
          success: false,
          userId: req.user.id,
          requiredPermission: permission,
          userPermissions,
          reason: 'Missing required permission'
        }, req);
        
        return res.status(403).json({
          success: false,
          error: `Missing required permission: ${permission}`
        });
      }
      
      next();
    };
  }

  /**
   * Verify 2FA token if enabled
   */
  static verify2FA() {
    return async (req, res, next) => {
      if (!req.user || !req.user.twoFactorEnabled) {
        return next();
      }
      
      const token = req.headers['x-2fa-token'] || req.body.twoFactorToken;
      
      if (!token) {
        return res.status(401).json({
          success: false,
          error: '2FA token required',
          require2FA: true
        });
      }
      
      // Get user's 2FA secret from database
      const userSecret = await this.get2FASecret(req.user.id);
      
      if (!AuthUtils.verify2FAToken(token, userSecret)) {
        await AuditUtils.logAuthEvent('auth_2fa_failed', {
          success: false,
          userId: req.user.id,
          reason: 'Invalid 2FA token'
        }, req);
        
        return res.status(401).json({
          success: false,
          error: 'Invalid 2FA token'
        });
      }
      
      req.user.twoFactorVerified = true;
      
      await AuditUtils.logAuthEvent('auth_2fa_success', {
        success: true,
        userId: req.user.id
      }, req);
      
      next();
    };
  }

  /**
   * Verify API key for service-to-service auth
   */
  static authenticateApiKey() {
    return async (req, res, next) => {
      const apiKey = req.headers['x-api-key'];
      
      if (!apiKey) {
        return res.status(401).json({
          success: false,
          error: 'API key required'
        });
      }
      
      // Verify API key (would check database)
      const keyData = await this.verifyApiKey(apiKey);
      
      if (!keyData) {
        await AuditUtils.logAuthEvent('auth_invalid_api_key', {
          success: false,
          reason: 'Invalid API key'
        }, req);
        
        return res.status(401).json({
          success: false,
          error: 'Invalid API key'
        });
      }
      
      // Check API key permissions
      if (keyData.permissions && !keyData.permissions.includes(req.path)) {
        return res.status(403).json({
          success: false,
          error: 'API key lacks required permissions'
        });
      }
      
      // Verify signature if required
      if (securityConfig.api.requireSignature) {
        const signature = req.headers[securityConfig.api.signatureHeader];
        const timestamp = req.headers[securityConfig.api.timestampHeader];
        
        if (!signature || !timestamp) {
          return res.status(401).json({
            success: false,
            error: 'Request signature required'
          });
        }
        
        // Check timestamp age
        const timestampAge = Date.now() - parseInt(timestamp);
        if (timestampAge > securityConfig.api.maxTimestampAge) {
          return res.status(401).json({
            success: false,
            error: 'Request timestamp too old'
          });
        }
        
        // Verify signature
        const body = JSON.stringify(req.body);
        if (!AuthUtils.verifyApiSignature(signature, keyData.secret, timestamp, body)) {
          return res.status(401).json({
            success: false,
            error: 'Invalid request signature'
          });
        }
      }
      
      req.apiKey = keyData;
      next();
    };
  }

  /**
   * Optional authentication - doesn't fail if no token
   */
  static optionalAuth() {
    return async (req, res, next) => {
      try {
        const authHeader = req.headers.authorization;
        const token = AuthUtils.extractBearerToken(authHeader);
        
        if (token) {
          const decoded = AuthUtils.verifyAccessToken(token);
          if (decoded && !(await this.isTokenBlacklisted(token))) {
            req.user = decoded;
            req.token = token;
          }
        }
        
        next();
      } catch (error) {
        // Continue without authentication
        next();
      }
    };
  }

  /**
   * Verify ownership of resource
   */
  static verifyOwnership(resourceGetter) {
    return async (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }
      
      try {
        const resource = await resourceGetter(req);
        
        if (!resource) {
          return res.status(404).json({
            success: false,
            error: 'Resource not found'
          });
        }
        
        // Check ownership
        const ownerId = resource.userId || resource.ownerId || resource.createdBy;
        
        if (ownerId !== req.user.id && req.user.role !== 'admin') {
          await AuditUtils.logAuthEvent('auth_ownership_denied', {
            success: false,
            userId: req.user.id,
            resourceId: resource.id,
            ownerId,
            reason: 'User does not own resource'
          }, req);
          
          return res.status(403).json({
            success: false,
            error: 'Access denied'
          });
        }
        
        req.resource = resource;
        next();
      } catch (error) {
        console.error('Ownership verification error:', error);
        
        return res.status(500).json({
          success: false,
          error: 'Failed to verify ownership'
        });
      }
    };
  }

  /**
   * Rate limit by user
   */
  static userRateLimit(maxRequests = 100, windowMs = 15 * 60 * 1000) {
    const userRequests = new Map();
    
    return async (req, res, next) => {
      if (!req.user) {
        return next();
      }
      
      const userId = req.user.id;
      const now = Date.now();
      
      if (!userRequests.has(userId)) {
        userRequests.set(userId, { count: 1, resetTime: now + windowMs });
        return next();
      }
      
      const userData = userRequests.get(userId);
      
      if (now > userData.resetTime) {
        userData.count = 1;
        userData.resetTime = now + windowMs;
        return next();
      }
      
      userData.count++;
      
      if (userData.count > maxRequests) {
        await AuditUtils.logAuthEvent('auth_rate_limit_exceeded', {
          success: false,
          userId,
          requests: userData.count,
          limit: maxRequests
        }, req);
        
        return res.status(429).json({
          success: false,
          error: 'Rate limit exceeded',
          retryAfter: Math.ceil((userData.resetTime - now) / 1000)
        });
      }
      
      next();
    };
  }

  /**
   * Check if token is blacklisted
   */
  static async isTokenBlacklisted(token) {
    // This would check Redis or database
    // For now, return false
    return false;
  }

  /**
   * Get user's 2FA secret
   */
  static async get2FASecret(userId) {
    // This would fetch from database
    // For demonstration, return a placeholder
    return null;
  }

  /**
   * Verify API key
   */
  static async verifyApiKey(apiKey) {
    // This would check database
    // For demonstration, return mock data
    if (!apiKey || !process.env.API_KEY) {
      return null;
    }
    if (apiKey === process.env.API_KEY) {
      return {
        id: 'configured-key',
        name: 'Configured API Key',
        permissions: ['read'],
      };
    }
    return null;
  }

  /**
   * Logout/blacklist token
   */
  static logout() {
    return async (req, res, next) => {
      if (req.token) {
        // Add token to blacklist
        await this.blacklistToken(req.token);
        
        await AuditUtils.logAuthEvent('logout', {
          success: true,
          userId: req.user?.id
        }, req);
      }
      
      // Clear session if exists
      if (req.session) {
        req.session.destroy();
      }
      
      // Clear cookies
      res.clearCookie('token');
      res.clearCookie('refreshToken');
      
      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    };
  }

  /**
   * Blacklist a token
   */
  static async blacklistToken(token) {
    // This would add to Redis with TTL
    // For now, just log
    console.log('Token blacklisted:', token.substring(0, 20) + '...');
  }
}

module.exports = AuthMiddleware;