const csrf = require('csurf');
const crypto = require('crypto');

class CSRFMiddleware {
  /**
   * Configure CSRF protection
   */
  static configure() {
    return csrf({
      cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000 // 24 hours
      },
      ignoreMethods: ['GET', 'HEAD', 'OPTIONS'],
      value: (req) => {
        // Support multiple sources for CSRF token
        return req.body._csrf ||
               req.query._csrf ||
               req.headers['x-csrf-token'] ||
               req.headers['x-xsrf-token'];
      }
    });
  }

  /**
   * Custom CSRF protection for APIs (Double Submit Cookie pattern)
   */
  static doubleSubmitCookie() {
    const tokens = new Map();
    
    return {
      generate: (req, res, next) => {
        // Generate CSRF token
        const token = crypto.randomBytes(32).toString('hex');
        const sessionId = req.session?.id || req.ip;
        
        // Store token
        tokens.set(sessionId, {
          token,
          createdAt: Date.now(),
          requestCount: 0
        });
        
        // Set token in cookie
        res.cookie('csrf-token', token, {
          httpOnly: false, // Must be readable by JavaScript
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 24 * 60 * 60 * 1000
        });
        
        // Also send in response header
        res.setHeader('X-CSRF-Token', token);
        
        next();
      },
      
      verify: (req, res, next) => {
        // Skip for safe methods
        if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
          return next();
        }
        
        const sessionId = req.session?.id || req.ip;
        const storedData = tokens.get(sessionId);
        
        if (!storedData) {
          return res.status(403).json({
            success: false,
            error: 'CSRF token not found'
          });
        }
        
        // Check token age
        const tokenAge = Date.now() - storedData.createdAt;
        if (tokenAge > 24 * 60 * 60 * 1000) {
          tokens.delete(sessionId);
          return res.status(403).json({
            success: false,
            error: 'CSRF token expired'
          });
        }
        
        // Get token from request
        const requestToken = req.headers['x-csrf-token'] ||
                           req.headers['x-xsrf-token'] ||
                           req.body._csrf ||
                           req.query._csrf;
        
        const cookieToken = req.cookies['csrf-token'];
        
        // Verify both tokens match and are correct
        if (!requestToken || !cookieToken || 
            requestToken !== storedData.token || 
            cookieToken !== storedData.token) {
          return res.status(403).json({
            success: false,
            error: 'Invalid CSRF token'
          });
        }
        
        // Update request count
        storedData.requestCount++;
        
        // Rotate token after certain number of requests
        if (storedData.requestCount >= 50) {
          tokens.delete(sessionId);
        }
        
        next();
      },
      
      cleanup: () => {
        // Clean up old tokens periodically
        const now = Date.now();
        const maxAge = 24 * 60 * 60 * 1000;
        
        for (const [sessionId, data] of tokens.entries()) {
          if (now - data.createdAt > maxAge) {
            tokens.delete(sessionId);
          }
        }
      }
    };
  }

  /**
   * Synchronizer Token Pattern for traditional web apps
   */
  static synchronizerToken() {
    const tokenStore = new Map();
    
    return {
      generate: (req, res, next) => {
        if (!req.session) {
          return next(new Error('Session required for CSRF protection'));
        }
        
        // Generate unique token for this session
        const token = crypto.randomBytes(32).toString('hex');
        const tokenId = crypto.randomBytes(16).toString('hex');
        
        // Store in session
        req.session.csrfToken = token;
        req.session.csrfTokenId = tokenId;
        
        // Store server-side with metadata
        tokenStore.set(tokenId, {
          token,
          sessionId: req.session.id,
          createdAt: Date.now(),
          used: false
        });
        
        // Make token available to views
        res.locals.csrfToken = token;
        
        next();
      },
      
      verify: (req, res, next) => {
        // Skip for safe methods
        if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
          return next();
        }
        
        if (!req.session || !req.session.csrfTokenId) {
          return res.status(403).json({
            success: false,
            error: 'No CSRF token in session'
          });
        }
        
        const tokenData = tokenStore.get(req.session.csrfTokenId);
        
        if (!tokenData) {
          return res.status(403).json({
            success: false,
            error: 'CSRF token not found'
          });
        }
        
        // Check if token was already used (replay attack)
        if (tokenData.used) {
          tokenStore.delete(req.session.csrfTokenId);
          return res.status(403).json({
            success: false,
            error: 'CSRF token already used'
          });
        }
        
        // Get token from request
        const requestToken = req.body._csrf ||
                           req.query._csrf ||
                           req.headers['x-csrf-token'];
        
        // Verify token
        if (!requestToken || requestToken !== tokenData.token) {
          return res.status(403).json({
            success: false,
            error: 'Invalid CSRF token'
          });
        }
        
        // Verify session match
        if (tokenData.sessionId !== req.session.id) {
          return res.status(403).json({
            success: false,
            error: 'CSRF token session mismatch'
          });
        }
        
        // Mark token as used
        tokenData.used = true;
        
        // Generate new token for next request
        const newToken = crypto.randomBytes(32).toString('hex');
        const newTokenId = crypto.randomBytes(16).toString('hex');
        
        req.session.csrfToken = newToken;
        req.session.csrfTokenId = newTokenId;
        
        tokenStore.set(newTokenId, {
          token: newToken,
          sessionId: req.session.id,
          createdAt: Date.now(),
          used: false
        });
        
        // Clean up old token
        tokenStore.delete(req.session.csrfTokenId);
        
        // Send new token in response
        res.setHeader('X-CSRF-Token', newToken);
        
        next();
      }
    };
  }

  /**
   * Origin verification (additional CSRF protection)
   */
  static verifyOrigin() {
    return (req, res, next) => {
      // Skip for safe methods
      if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
      }
      
      const origin = req.headers.origin || req.headers.referer;
      
      if (!origin) {
        // No origin header could be legitimate for some requests
        // Log for monitoring
        console.warn(`No origin header for ${req.method} ${req.path}`);
        return next();
      }
      
      // Parse origin
      let originUrl;
      try {
        originUrl = new URL(origin);
      } catch (error) {
        return res.status(403).json({
          success: false,
          error: 'Invalid origin header'
        });
      }
      
      // Get allowed origins
      const allowedOrigins = process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(',')
        : ['http://localhost:3000', 'http://localhost:3001'];
      
      // Check if origin is allowed
      const isAllowed = allowedOrigins.some(allowed => {
        try {
          const allowedUrl = new URL(allowed);
          return originUrl.protocol === allowedUrl.protocol &&
                 originUrl.host === allowedUrl.host;
        } catch (error) {
          return false;
        }
      });
      
      if (!isAllowed) {
        console.warn(`Blocked request from unauthorized origin: ${origin}`);
        return res.status(403).json({
          success: false,
          error: 'Unauthorized origin'
        });
      }
      
      next();
    };
  }

  /**
   * Custom token validation for SPA/Mobile apps
   */
  static validateCustomToken() {
    return (req, res, next) => {
      // Skip for safe methods
      if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
        return next();
      }
      
      // For mobile apps or SPAs that can't use cookies
      const customToken = req.headers['x-request-token'];
      
      if (!customToken) {
        return next(); // Fall back to other CSRF methods
      }
      
      // Validate custom token format and signature
      try {
        const [payload, signature] = customToken.split('.');
        
        if (!payload || !signature) {
          throw new Error('Invalid token format');
        }
        
        // Decode payload
        const decodedPayload = JSON.parse(
          Buffer.from(payload, 'base64').toString('utf8')
        );
        
        // Check timestamp (prevent replay attacks)
        const tokenAge = Date.now() - decodedPayload.timestamp;
        if (tokenAge > 5 * 60 * 1000) { // 5 minutes
          throw new Error('Token expired');
        }
        
        // Verify signature
        const secret = process.env.CSRF_SECRET || 'default-csrf-secret';
        const expectedSignature = crypto
          .createHmac('sha256', secret)
          .update(payload)
          .digest('base64');
        
        if (signature !== expectedSignature) {
          throw new Error('Invalid signature');
        }
        
        // Check if token matches session/user
        if (decodedPayload.userId && req.user && 
            decodedPayload.userId !== req.user.id) {
          throw new Error('Token user mismatch');
        }
        
        next();
      } catch (error) {
        return res.status(403).json({
          success: false,
          error: 'Invalid request token'
        });
      }
    };
  }

  /**
   * CSRF error handler
   */
  static errorHandler() {
    return (err, req, res, next) => {
      if (err.code !== 'EBADCSRFTOKEN') {
        return next(err);
      }
      
      // Log CSRF attempt
      console.warn('CSRF attempt detected:', {
        ip: req.ip,
        method: req.method,
        path: req.path,
        origin: req.headers.origin,
        referer: req.headers.referer,
        userAgent: req.headers['user-agent']
      });
      
      res.status(403).json({
        success: false,
        error: 'Invalid CSRF token',
        message: 'Form submission failed. Please refresh the page and try again.'
      });
    };
  }

  /**
   * Generate CSRF token for API responses
   */
  static provideToken() {
    return (req, res, next) => {
      if (req.csrfToken) {
        res.locals.csrfToken = req.csrfToken();
        
        // Also set in response header for SPAs
        res.setHeader('X-CSRF-Token', res.locals.csrfToken);
      }
      next();
    };
  }
}

module.exports = CSRFMiddleware;