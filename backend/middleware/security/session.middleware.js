const session = require('express-session');
const RedisStore = require('connect-redis').default;
const redis = require('redis');
const crypto = require('crypto');
const securityConfig = require('../../config/security.config');

class SessionMiddleware {
  /**
   * Create Redis client for session storage
   */
  static createRedisClient() {
    if (!process.env.REDIS_URL) {
      console.warn('Redis URL not configured, sessions will use memory store');
      return null;
    }
    
    const client = redis.createClient({
      url: process.env.REDIS_URL,
      socket: {
        reconnectStrategy: (retries) => Math.min(retries * 50, 2000)
      }
    });
    
    client.connect().catch(console.error);
    
    client.on('error', (err) => {
      console.error('Redis Session Client Error:', err);
    });
    
    client.on('connect', () => {
      console.log('Redis Session Store connected');
    });
    
    return client;
  }

  /**
   * Configure secure session management
   */
  static configure() {
    const redisClient = this.createRedisClient();
    const sessionConfig = { ...securityConfig.session };
    
    // Use Redis store if available
    if (redisClient) {
      sessionConfig.store = new RedisStore({
        client: redisClient,
        prefix: 'sess:',
        ttl: sessionConfig.cookie.maxAge / 1000, // TTL in seconds
        disableTouch: false
      });
    }
    
    // Generate secure session secret if not provided
    if (!sessionConfig.secret) {
      sessionConfig.secret = crypto.randomBytes(64).toString('hex');
      console.warn('Using generated session secret - set SESSION_SECRET in production');
    }
    
    return session(sessionConfig);
  }

  /**
   * Session fingerprinting for additional security
   */
  static fingerprintSession() {
    return (req, res, next) => {
      if (!req.session) {
        return next();
      }
      
      // Generate fingerprint from request characteristics
      const fingerprint = this.generateFingerprint(req);
      
      // Check if this is a new session
      if (!req.session.fingerprint) {
        req.session.fingerprint = fingerprint;
        req.session.createdAt = Date.now();
        req.session.lastActivity = Date.now();
        return next();
      }
      
      // Verify fingerprint matches
      if (req.session.fingerprint !== fingerprint) {
        console.warn('Session fingerprint mismatch detected', {
          sessionId: req.session.id,
          expected: req.session.fingerprint,
          actual: fingerprint,
          ip: req.ip
        });
        
        // Destroy compromised session
        req.session.destroy((err) => {
          if (err) {
            console.error('Failed to destroy compromised session:', err);
          }
        });
        
        return res.status(401).json({
          success: false,
          error: 'Session security violation detected'
        });
      }
      
      // Update last activity
      req.session.lastActivity = Date.now();
      
      next();
    };
  }

  /**
   * Generate session fingerprint
   */
  static generateFingerprint(req) {
    const components = [
      req.headers['user-agent'] || '',
      req.headers['accept-language'] || '',
      req.headers['accept-encoding'] || '',
      req.ip || req.connection.remoteAddress || ''
    ];
    
    // Create hash of components
    return crypto
      .createHash('sha256')
      .update(components.join('|'))
      .digest('hex');
  }

  /**
   * Session timeout management
   */
  static enforceTimeout() {
    const maxInactivity = 30 * 60 * 1000; // 30 minutes
    const absoluteTimeout = 24 * 60 * 60 * 1000; // 24 hours
    
    return (req, res, next) => {
      if (!req.session || !req.session.createdAt) {
        return next();
      }
      
      const now = Date.now();
      const sessionAge = now - req.session.createdAt;
      const inactivityPeriod = now - (req.session.lastActivity || req.session.createdAt);
      
      // Check absolute timeout
      if (sessionAge > absoluteTimeout) {
        req.session.destroy((err) => {
          if (err) {
            console.error('Failed to destroy expired session:', err);
          }
        });
        
        return res.status(401).json({
          success: false,
          error: 'Session expired',
          reason: 'absolute_timeout'
        });
      }
      
      // Check inactivity timeout
      if (inactivityPeriod > maxInactivity) {
        req.session.destroy((err) => {
          if (err) {
            console.error('Failed to destroy inactive session:', err);
          }
        });
        
        return res.status(401).json({
          success: false,
          error: 'Session expired due to inactivity',
          reason: 'inactivity_timeout'
        });
      }
      
      // Update last activity
      req.session.lastActivity = now;
      
      // Regenerate session ID periodically
      if (sessionAge > 15 * 60 * 1000 && !req.session.regenerated) {
        req.session.regenerate((err) => {
          if (err) {
            console.error('Failed to regenerate session:', err);
          } else {
            req.session.regenerated = true;
            req.session.regeneratedAt = now;
          }
        });
      }
      
      next();
    };
  }

  /**
   * Concurrent session control
   */
  static limitConcurrentSessions() {
    const userSessions = new Map();
    
    return (req, res, next) => {
      if (!req.session || !req.user) {
        return next();
      }
      
      const userId = req.user.id;
      const sessionId = req.session.id;
      
      // Get user's current sessions
      let sessions = userSessions.get(userId) || [];
      
      // Remove expired sessions
      sessions = sessions.filter(s => 
        Date.now() - s.createdAt < 24 * 60 * 60 * 1000
      );
      
      // Check if this session is already tracked
      const existingSession = sessions.find(s => s.id === sessionId);
      
      if (!existingSession) {
        // Add new session
        sessions.push({
          id: sessionId,
          createdAt: Date.now(),
          ip: req.ip,
          userAgent: req.headers['user-agent']
        });
        
        // Limit concurrent sessions (configurable)
        const maxSessions = req.user.tier === 'enterprise' ? 5 : 3;
        
        if (sessions.length > maxSessions) {
          // Remove oldest session
          sessions.shift();
          
          console.warn(`User ${userId} exceeded max concurrent sessions`);
        }
        
        userSessions.set(userId, sessions);
      }
      
      next();
    };
  }

  /**
   * Session hijacking protection
   */
  static protectAgainstHijacking() {
    return (req, res, next) => {
      if (!req.session) {
        return next();
      }
      
      // Track IP changes
      if (!req.session.initialIP) {
        req.session.initialIP = req.ip;
      } else if (req.session.initialIP !== req.ip) {
        // IP changed - potential hijacking
        console.warn('Session IP change detected', {
          sessionId: req.session.id,
          originalIP: req.session.initialIP,
          currentIP: req.ip
        });
        
        // Require re-authentication
        req.session.requireReauth = true;
      }
      
      // Track User-Agent changes
      const currentUA = req.headers['user-agent'] || '';
      if (!req.session.userAgent) {
        req.session.userAgent = currentUA;
      } else if (req.session.userAgent !== currentUA) {
        // User-Agent changed - potential hijacking
        console.warn('Session User-Agent change detected', {
          sessionId: req.session.id,
          original: req.session.userAgent,
          current: currentUA
        });
        
        // Require re-authentication
        req.session.requireReauth = true;
      }
      
      // Check if re-authentication is required
      if (req.session.requireReauth) {
        return res.status(401).json({
          success: false,
          error: 'Re-authentication required',
          reason: 'session_security'
        });
      }
      
      next();
    };
  }

  /**
   * Secure session cookie configuration
   */
  static secureCookies() {
    return (req, res, next) => {
      // Ensure cookies are configured securely
      if (req.session && req.sessionID) {
        const cookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: securityConfig.session.cookie.maxAge,
          domain: securityConfig.session.cookie.domain
        };
        
        // Re-set cookie with secure options
        res.cookie(securityConfig.session.name, req.sessionID, cookieOptions);
      }
      
      next();
    };
  }

  /**
   * Session data encryption
   */
  static encryptSessionData() {
    return (req, res, next) => {
      if (!req.session) {
        return next();
      }
      
      // Encrypt sensitive session data
      const originalSave = req.session.save.bind(req.session);
      
      req.session.save = function(callback) {
        // Encrypt sensitive fields before saving
        const sensitiveFields = ['creditCard', 'ssn', 'bankAccount'];
        
        sensitiveFields.forEach(field => {
          if (this[field]) {
            this[field] = encrypt(this[field]);
          }
        });
        
        originalSave(callback);
      };
      
      // Decrypt on load
      const sensitiveFields = ['creditCard', 'ssn', 'bankAccount'];
      
      sensitiveFields.forEach(field => {
        if (req.session[field]) {
          try {
            req.session[field] = decrypt(req.session[field]);
          } catch (error) {
            console.error(`Failed to decrypt session field ${field}:`, error);
            delete req.session[field];
          }
        }
      });
      
      next();
    };
  }

  /**
   * Session audit logging
   */
  static auditSessions() {
    return (req, res, next) => {
      if (!req.session) {
        return next();
      }
      
      // Log session events
      const events = ['create', 'destroy', 'regenerate'];
      
      events.forEach(event => {
        const originalMethod = req.session[event];
        if (originalMethod) {
          req.session[event] = function(...args) {
            console.log('Session event:', {
              event,
              sessionId: req.sessionID,
              userId: req.user?.id,
              ip: req.ip,
              timestamp: new Date()
            });
            
            return originalMethod.apply(this, args);
          };
        }
      });
      
      next();
    };
  }

  /**
   * Clean up expired sessions
   */
  static cleanupExpiredSessions() {
    // This would typically be run as a scheduled job
    return async () => {
      if (!this.redisClient) {
        console.log('No Redis client, skipping session cleanup');
        return;
      }
      
      try {
        const keys = await this.redisClient.keys('sess:*');
        let cleaned = 0;
        
        for (const key of keys) {
          const ttl = await this.redisClient.ttl(key);
          if (ttl === -1) {
            // No expiration set, remove old sessions
            const session = await this.redisClient.get(key);
            if (session) {
              const data = JSON.parse(session);
              const age = Date.now() - (data.createdAt || 0);
              
              if (age > 24 * 60 * 60 * 1000) {
                await this.redisClient.del(key);
                cleaned++;
              }
            }
          }
        }
        
        console.log(`Cleaned up ${cleaned} expired sessions`);
      } catch (error) {
        console.error('Session cleanup error:', error);
      }
    };
  }
}

// Helper functions for encryption
function encrypt(data) {
  const algorithm = 'aes-256-gcm';
  const key = Buffer.from(process.env.SESSION_ENCRYPTION_KEY || crypto.randomBytes(32));
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  
  let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
}

function decrypt(encryptedData) {
  const algorithm = 'aes-256-gcm';
  const key = Buffer.from(process.env.SESSION_ENCRYPTION_KEY || crypto.randomBytes(32));
  const decipher = crypto.createDecipheriv(
    algorithm,
    key,
    Buffer.from(encryptedData.iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
  
  let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return JSON.parse(decrypted);
}

module.exports = SessionMiddleware;