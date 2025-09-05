const rateLimit = require('express-rate-limit');
const slowDown = require('express-slow-down');
const RedisStore = require('rate-limit-redis');
const redis = require('redis');
const securityConfig = require('../../config/security.config');

// Create Redis client for distributed rate limiting
let redisClient = null;
if (process.env.REDIS_URL) {
  redisClient = redis.createClient({
    url: process.env.REDIS_URL,
    socket: {
      reconnectStrategy: (retries) => Math.min(retries * 50, 2000)
    }
  });
  
  redisClient.connect().catch(console.error);
  
  redisClient.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });
}

class RateLimitMiddleware {
  /**
   * Create general rate limiter
   */
  static createGeneralLimiter() {
    const config = securityConfig.rateLimit.general;
    
    const options = {
      windowMs: config.windowMs,
      max: config.max,
      message: config.message,
      standardHeaders: config.standardHeaders,
      legacyHeaders: config.legacyHeaders,
      skipSuccessfulRequests: config.skipSuccessfulRequests,
      handler: (req, res) => {
        res.status(429).json({
          success: false,
          error: config.message,
          retryAfter: Math.ceil(config.windowMs / 1000)
        });
      },
      skip: (req) => {
        // Skip rate limiting for whitelisted IPs
        const whitelistedIPs = process.env.WHITELISTED_IPS?.split(',') || [];
        return whitelistedIPs.includes(req.ip);
      }
    };
    
    // Use Redis store if available for distributed rate limiting
    if (redisClient) {
      options.store = new RedisStore({
        client: redisClient,
        prefix: 'rl:general:'
      });
    }
    
    return rateLimit(options);
  }

  /**
   * Create authentication rate limiter (stricter)
   */
  static createAuthLimiter() {
    const config = securityConfig.rateLimit.auth;
    
    const options = {
      windowMs: config.windowMs,
      max: config.max,
      skipFailedRequests: config.skipFailedRequests,
      message: 'Too many authentication attempts, please try again later',
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        // Log suspicious activity
        console.warn(`Potential brute force attack from IP: ${req.ip}`);
        
        res.status(429).json({
          success: false,
          error: 'Too many authentication attempts, account temporarily locked',
          retryAfter: Math.ceil(config.windowMs / 1000)
        });
      },
      keyGenerator: (req) => {
        // Use combination of IP and username/email for more precise limiting
        const identifier = req.body.email || req.body.username || '';
        return `${req.ip}:${identifier}`;
      }
    };
    
    if (redisClient) {
      options.store = new RedisStore({
        client: redisClient,
        prefix: 'rl:auth:'
      });
    }
    
    return rateLimit(options);
  }

  /**
   * Create API endpoint rate limiter
   */
  static createApiLimiter() {
    const config = securityConfig.rateLimit.api;
    
    const options = {
      windowMs: config.windowMs,
      max: config.max,
      message: 'API rate limit exceeded',
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        res.status(429).json({
          success: false,
          error: 'API rate limit exceeded',
          limit: config.max,
          window: config.windowMs / 1000,
          retryAfter: Math.ceil(config.windowMs / 1000)
        });
      },
      keyGenerator: (req) => {
        // Use API key if present, otherwise use IP
        const apiKey = req.headers['x-api-key'];
        return apiKey || req.ip;
      }
    };
    
    if (redisClient) {
      options.store = new RedisStore({
        client: redisClient,
        prefix: 'rl:api:'
      });
    }
    
    return rateLimit(options);
  }

  /**
   * Create file upload rate limiter
   */
  static createUploadLimiter() {
    const config = securityConfig.rateLimit.upload;
    
    const options = {
      windowMs: config.windowMs,
      max: config.max,
      message: 'Too many file uploads, please try again later',
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res) => {
        res.status(429).json({
          success: false,
          error: 'Upload limit exceeded, please try again later',
          retryAfter: Math.ceil(config.windowMs / 1000)
        });
      }
    };
    
    if (redisClient) {
      options.store = new RedisStore({
        client: redisClient,
        prefix: 'rl:upload:'
      });
    }
    
    return rateLimit(options);
  }

  /**
   * Create speed limiter (gradually slows down responses)
   */
  static createSpeedLimiter() {
    const options = {
      windowMs: 15 * 60 * 1000, // 15 minutes
      delayAfter: 50, // Allow 50 requests per windowMs without delay
      delayMs: 100, // Begin adding 100ms delay per request
      maxDelayMs: 2000, // Maximum delay of 2 seconds
      skipSuccessfulRequests: false,
      skipFailedRequests: false,
      onLimitReached: (req, res) => {
        console.warn(`Speed limit reached for IP: ${req.ip}`);
      }
    };
    
    if (redisClient) {
      options.store = new RedisStore({
        client: redisClient,
        prefix: 'sl:general:'
      });
    }
    
    return slowDown(options);
  }

  /**
   * Create custom rate limiter for specific endpoints
   */
  static createCustomLimiter(config) {
    const defaults = {
      windowMs: 15 * 60 * 1000,
      max: 100,
      message: 'Too many requests',
      standardHeaders: true,
      legacyHeaders: false
    };
    
    const options = { ...defaults, ...config };
    
    if (redisClient) {
      options.store = new RedisStore({
        client: redisClient,
        prefix: `rl:custom:${config.name || 'default'}:`
      });
    }
    
    return rateLimit(options);
  }

  /**
   * Dynamic rate limiting based on user tier
   */
  static createTieredLimiter() {
    return (req, res, next) => {
      // Determine user tier from JWT or session
      const userTier = req.user?.tier || 'free';
      
      const tierLimits = {
        free: { windowMs: 15 * 60 * 1000, max: 100 },
        pro: { windowMs: 15 * 60 * 1000, max: 500 },
        enterprise: { windowMs: 15 * 60 * 1000, max: 2000 }
      };
      
      const config = tierLimits[userTier] || tierLimits.free;
      
      const limiter = rateLimit({
        windowMs: config.windowMs,
        max: config.max,
        message: `Rate limit exceeded for ${userTier} tier`,
        standardHeaders: true,
        legacyHeaders: false,
        keyGenerator: (req) => {
          return req.user?.id || req.ip;
        },
        handler: (req, res) => {
          res.status(429).json({
            success: false,
            error: `Rate limit exceeded for ${userTier} tier`,
            tier: userTier,
            limit: config.max,
            upgrade: userTier === 'free' ? 'Upgrade to Pro for higher limits' : null
          });
        },
        store: redisClient ? new RedisStore({
          client: redisClient,
          prefix: `rl:tiered:${userTier}:`
        }) : undefined
      });
      
      limiter(req, res, next);
    };
  }

  /**
   * IP-based blocking for suspicious activity
   */
  static createIPBlocker() {
    const blockedIPs = new Set();
    const suspiciousActivity = new Map();
    
    return (req, res, next) => {
      const ip = req.ip;
      
      // Check if IP is permanently blocked
      if (blockedIPs.has(ip)) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }
      
      // Track suspicious patterns
      const patterns = [
        /(\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bDROP\b)/i, // SQL injection
        /<script[\s\S]*?>[\s\S]*?<\/script>/gi, // XSS attempts
        /\.\.\/|\.\.\\/, // Directory traversal
        /\${.*}|{{.*}}/ // Template injection
      ];
      
      const requestData = JSON.stringify({
        body: req.body,
        query: req.query,
        params: req.params
      });
      
      let isSuspicious = false;
      for (const pattern of patterns) {
        if (pattern.test(requestData)) {
          isSuspicious = true;
          break;
        }
      }
      
      if (isSuspicious) {
        // Track suspicious activity
        const activityCount = suspiciousActivity.get(ip) || 0;
        suspiciousActivity.set(ip, activityCount + 1);
        
        // Block IP after 5 suspicious requests
        if (activityCount >= 5) {
          blockedIPs.add(ip);
          console.error(`IP ${ip} has been blocked due to suspicious activity`);
          
          return res.status(403).json({
            success: false,
            error: 'Access denied due to suspicious activity'
          });
        }
        
        console.warn(`Suspicious activity detected from IP ${ip} (count: ${activityCount + 1})`);
      }
      
      next();
    };
  }

  /**
   * Endpoint-specific rate limiting
   */
  static createEndpointLimiter(endpoint, config = {}) {
    const defaults = {
      '/api/auth/login': { windowMs: 15 * 60 * 1000, max: 5 },
      '/api/auth/register': { windowMs: 60 * 60 * 1000, max: 3 },
      '/api/auth/reset-password': { windowMs: 60 * 60 * 1000, max: 3 },
      '/api/upload': { windowMs: 15 * 60 * 1000, max: 10 },
      '/api/export': { windowMs: 60 * 60 * 1000, max: 5 },
      '/api/search': { windowMs: 1 * 60 * 1000, max: 30 }
    };
    
    const endpointConfig = { ...defaults[endpoint], ...config };
    
    if (!endpointConfig.windowMs || !endpointConfig.max) {
      // Return a pass-through middleware if no config found
      return (req, res, next) => next();
    }
    
    return rateLimit({
      windowMs: endpointConfig.windowMs,
      max: endpointConfig.max,
      message: `Rate limit exceeded for ${endpoint}`,
      standardHeaders: true,
      legacyHeaders: false,
      keyGenerator: (req) => {
        return `${req.ip}:${endpoint}`;
      },
      store: redisClient ? new RedisStore({
        client: redisClient,
        prefix: `rl:endpoint:${endpoint.replace(/\//g, '_')}:`
      }) : undefined
    });
  }

  /**
   * Distributed rate limiting across multiple servers
   */
  static createDistributedLimiter(namespace = 'distributed') {
    if (!redisClient) {
      console.warn('Redis not configured, falling back to in-memory rate limiting');
      return this.createGeneralLimiter();
    }
    
    return rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
      store: new RedisStore({
        client: redisClient,
        prefix: `rl:${namespace}:`,
        sendCommand: (...args) => redisClient.sendCommand(args)
      }),
      handler: (req, res) => {
        res.status(429).json({
          success: false,
          error: 'Rate limit exceeded',
          message: 'Please wait before making another request'
        });
      }
    });
  }

  /**
   * Reset rate limit for a specific key
   */
  static async resetRateLimit(key, namespace = 'general') {
    if (!redisClient) {
      console.warn('Redis not configured, cannot reset rate limit');
      return false;
    }
    
    try {
      const redisKey = `rl:${namespace}:${key}`;
      await redisClient.del(redisKey);
      return true;
    } catch (error) {
      console.error('Failed to reset rate limit:', error);
      return false;
    }
  }

  /**
   * Get current rate limit status for a key
   */
  static async getRateLimitStatus(key, namespace = 'general') {
    if (!redisClient) {
      return null;
    }
    
    try {
      const redisKey = `rl:${namespace}:${key}`;
      const count = await redisClient.get(redisKey);
      return count ? parseInt(count, 10) : 0;
    } catch (error) {
      console.error('Failed to get rate limit status:', error);
      return null;
    }
  }
}

module.exports = RateLimitMiddleware;