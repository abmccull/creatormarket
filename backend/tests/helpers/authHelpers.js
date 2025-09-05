/**
 * Authentication Test Helpers
 */

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

class AuthHelpers {
  /**
   * Generate a test JWT token
   * @param {Object} payload - Token payload
   * @param {string} secret - JWT secret (optional)
   * @param {Object} options - JWT options (optional)
   * @returns {string} JWT token
   */
  static generateTestToken(payload = {}, secret = null, options = {}) {
    const defaultPayload = {
      id: 'test-user-id',
      email: 'test@example.com',
      role: 'user',
      ...payload
    };

    const jwtSecret = secret || process.env.JWT_SECRET || 'test-secret';
    const jwtOptions = {
      expiresIn: '1h',
      ...options
    };

    return jwt.sign(defaultPayload, jwtSecret, jwtOptions);
  }

  /**
   * Generate an expired JWT token
   * @param {Object} payload - Token payload
   * @returns {string} Expired JWT token
   */
  static generateExpiredToken(payload = {}) {
    const defaultPayload = {
      id: 'test-user-id',
      email: 'test@example.com',
      role: 'user',
      ...payload
    };

    return jwt.sign(defaultPayload, process.env.JWT_SECRET || 'test-secret', {
      expiresIn: '-1h' // Expired 1 hour ago
    });
  }

  /**
   * Generate an invalid JWT token
   * @returns {string} Invalid JWT token
   */
  static generateInvalidToken() {
    return 'invalid.jwt.token';
  }

  /**
   * Generate a test API key
   * @param {string} prefix - API key prefix
   * @returns {string} API key
   */
  static generateTestApiKey(prefix = 'test') {
    const randomPart = Math.random().toString(36).substring(2, 15);
    return `${prefix}_${randomPart}`;
  }

  /**
   * Hash a password for testing
   * @param {string} password - Plain text password
   * @returns {Promise<string>} Hashed password
   */
  static async hashPassword(password) {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Create auth headers for requests
   * @param {string} token - JWT token
   * @returns {Object} Headers object
   */
  static createAuthHeaders(token) {
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Create API key headers for requests
   * @param {string} apiKey - API key
   * @returns {Object} Headers object
   */
  static createApiKeyHeaders(apiKey) {
    return {
      'X-API-Key': apiKey,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Create test user session data
   * @param {Object} overrides - Override default values
   * @returns {Object} Session data
   */
  static createTestSession(overrides = {}) {
    return {
      id: 'test-session-id',
      userId: 'test-user-id',
      ipAddress: '127.0.0.1',
      userAgent: 'Test User Agent',
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      isValid: true,
      ...overrides
    };
  }

  /**
   * Mock authentication middleware
   * @param {Object} user - User object to authenticate
   * @returns {Function} Middleware function
   */
  static mockAuthMiddleware(user = null) {
    return (req, res, next) => {
      if (user) {
        req.user = user;
        req.isAuthenticated = true;
      } else {
        req.user = null;
        req.isAuthenticated = false;
      }
      next();
    };
  }

  /**
   * Mock role-based authorization middleware
   * @param {string|Array} allowedRoles - Allowed roles
   * @returns {Function} Middleware function
   */
  static mockAuthorizationMiddleware(allowedRoles) {
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      next();
    };
  }

  /**
   * Create test user with different roles
   * @param {string} role - User role
   * @param {Object} overrides - Override default values
   * @returns {Object} User object
   */
  static createTestUser(role = 'user', overrides = {}) {
    const users = {
      admin: {
        id: 'admin-user-id',
        email: 'admin@test.com',
        username: 'admin',
        role: 'admin',
        permissions: ['read', 'write', 'delete', 'admin']
      },
      creator: {
        id: 'creator-user-id',
        email: 'creator@test.com',
        username: 'creator',
        role: 'user',
        type: 'creator',
        permissions: ['read', 'write']
      },
      brand: {
        id: 'brand-user-id',
        email: 'brand@test.com',
        username: 'brand',
        role: 'user',
        type: 'brand',
        permissions: ['read', 'write']
      },
      user: {
        id: 'regular-user-id',
        email: 'user@test.com',
        username: 'user',
        role: 'user',
        permissions: ['read']
      }
    };

    return {
      ...users[role],
      firstName: 'Test',
      lastName: 'User',
      isEmailVerified: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides
    };
  }

  /**
   * Verify JWT token (for testing)
   * @param {string} token - JWT token
   * @param {string} secret - JWT secret (optional)
   * @returns {Object|null} Decoded token or null if invalid
   */
  static verifyTestToken(token, secret = null) {
    try {
      const jwtSecret = secret || process.env.JWT_SECRET || 'test-secret';
      return jwt.verify(token, jwtSecret);
    } catch (error) {
      return null;
    }
  }

  /**
   * Create CSRF token for testing
   * @returns {string} CSRF token
   */
  static generateCsrfToken() {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  /**
   * Create test rate limit data
   * @param {Object} overrides - Override default values
   * @returns {Object} Rate limit data
   */
  static createRateLimitData(overrides = {}) {
    return {
      ip: '127.0.0.1',
      requests: 1,
      windowStart: Date.now(),
      limit: 100,
      windowMs: 15 * 60 * 1000, // 15 minutes
      ...overrides
    };
  }
}

module.exports = AuthHelpers;