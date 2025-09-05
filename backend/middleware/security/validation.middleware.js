const { body, query, param, validationResult } = require('express-validator');
const xss = require('xss');
const DOMPurify = require('dompurify');
const { JSDOM } = require('jsdom');
const mongoSanitize = require('express-mongo-sanitize');

// Initialize DOMPurify with JSDOM
const window = new JSDOM('').window;
const purify = DOMPurify(window);

class ValidationMiddleware {
  /**
   * Sanitize input to prevent XSS attacks
   * @param {string} input - Input to sanitize
   * @returns {string} Sanitized input
   */
  static sanitizeInput(input) {
    if (typeof input !== 'string') {
      return input;
    }
    
    // Use DOMPurify for HTML sanitization
    let sanitized = purify.sanitize(input, {
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [],
      KEEP_CONTENT: true
    });
    
    // Additional XSS filtering
    sanitized = xss(sanitized, {
      whiteList: {},
      stripIgnoreTag: true,
      stripIgnoreTagBody: ['script', 'style']
    });
    
    // Remove any remaining dangerous patterns
    sanitized = sanitized
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '')
      .replace(/eval\(/gi, '')
      .replace(/expression\(/gi, '');
    
    return sanitized.trim();
  }

  /**
   * Deep sanitize object recursively
   * @param {object} obj - Object to sanitize
   * @returns {object} Sanitized object
   */
  static deepSanitize(obj) {
    if (typeof obj !== 'object' || obj === null) {
      return this.sanitizeInput(obj);
    }
    
    if (Array.isArray(obj)) {
      return obj.map(item => this.deepSanitize(item));
    }
    
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      const sanitizedKey = this.sanitizeInput(key);
      sanitized[sanitizedKey] = this.deepSanitize(value);
    }
    
    return sanitized;
  }

  /**
   * Middleware to sanitize all request inputs
   */
  static sanitizeAll() {
    return (req, res, next) => {
      // Sanitize body
      if (req.body) {
        req.body = this.deepSanitize(req.body);
      }
      
      // Sanitize query parameters
      if (req.query) {
        req.query = this.deepSanitize(req.query);
      }
      
      // Sanitize URL parameters
      if (req.params) {
        req.params = this.deepSanitize(req.params);
      }
      
      // Sanitize headers (selective)
      const headersToSanitize = ['user-agent', 'referer', 'x-forwarded-for'];
      headersToSanitize.forEach(header => {
        if (req.headers[header]) {
          req.headers[header] = this.sanitizeInput(req.headers[header]);
        }
      });
      
      next();
    };
  }

  /**
   * Prevent NoSQL injection attacks
   */
  static preventNoSQLInjection() {
    return mongoSanitize({
      replaceWith: '_',
      onSanitize: ({ req, key }) => {
        console.warn(`NoSQL injection attempt detected and blocked: ${key}`);
      }
    });
  }

  /**
   * Validate email format
   */
  static validateEmail() {
    return body('email')
      .isEmail()
      .withMessage('Invalid email format')
      .normalizeEmail()
      .toLowerCase()
      .trim()
      .isLength({ max: 255 })
      .withMessage('Email must not exceed 255 characters');
  }

  /**
   * Validate password requirements
   */
  static validatePassword() {
    return body('password')
      .isLength({ min: 12, max: 128 })
      .withMessage('Password must be between 12 and 128 characters')
      .matches(/[A-Z]/)
      .withMessage('Password must contain at least one uppercase letter')
      .matches(/[a-z]/)
      .withMessage('Password must contain at least one lowercase letter')
      .matches(/\d/)
      .withMessage('Password must contain at least one number')
      .matches(/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/)
      .withMessage('Password must contain at least one special character')
      .custom((value) => {
        // Check for common passwords
        const commonPasswords = ['password', '123456', 'password123', 'admin', 'letmein'];
        if (commonPasswords.includes(value.toLowerCase())) {
          throw new Error('Password is too common');
        }
        return true;
      });
  }

  /**
   * Validate username
   */
  static validateUsername() {
    return body('username')
      .isLength({ min: 3, max: 30 })
      .withMessage('Username must be between 3 and 30 characters')
      .matches(/^[a-zA-Z0-9_-]+$/)
      .withMessage('Username can only contain letters, numbers, underscores, and hyphens')
      .trim();
  }

  /**
   * Validate phone number
   */
  static validatePhone() {
    return body('phone')
      .optional()
      .isMobilePhone()
      .withMessage('Invalid phone number format');
  }

  /**
   * Validate URL
   */
  static validateURL(field = 'url') {
    return body(field)
      .isURL({
        protocols: ['http', 'https'],
        require_protocol: true,
        require_valid_protocol: true,
        require_host: true,
        require_tld: true,
        allow_query_components: true,
        allow_fragments: true
      })
      .withMessage('Invalid URL format');
  }

  /**
   * Validate UUID
   */
  static validateUUID(field = 'id') {
    return param(field)
      .isUUID()
      .withMessage('Invalid UUID format');
  }

  /**
   * Validate pagination parameters
   */
  static validatePagination() {
    return [
      query('page')
        .optional()
        .isInt({ min: 1, max: 1000 })
        .withMessage('Page must be between 1 and 1000')
        .toInt(),
      query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100')
        .toInt(),
      query('sort')
        .optional()
        .matches(/^[a-zA-Z_]+$/)
        .withMessage('Invalid sort field'),
      query('order')
        .optional()
        .isIn(['asc', 'desc', 'ASC', 'DESC'])
        .withMessage('Order must be asc or desc')
    ];
  }

  /**
   * Validate date range
   */
  static validateDateRange() {
    return [
      query('startDate')
        .optional()
        .isISO8601()
        .withMessage('Invalid start date format')
        .toDate(),
      query('endDate')
        .optional()
        .isISO8601()
        .withMessage('Invalid end date format')
        .toDate()
        .custom((value, { req }) => {
          if (req.query.startDate && value < req.query.startDate) {
            throw new Error('End date must be after start date');
          }
          return true;
        })
    ];
  }

  /**
   * Validate file upload
   */
  static validateFileUpload(fieldName = 'file') {
    return (req, res, next) => {
      if (!req.files || !req.files[fieldName]) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded'
        });
      }
      
      const file = req.files[fieldName];
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf'
      ];
      
      const maxSize = 10 * 1024 * 1024; // 10MB
      
      // Check file type
      if (!allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid file type. Allowed types: JPEG, PNG, GIF, WebP, PDF'
        });
      }
      
      // Check file size
      if (file.size > maxSize) {
        return res.status(400).json({
          success: false,
          error: 'File size exceeds 10MB limit'
        });
      }
      
      // Check file extension
      const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'];
      const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      
      if (!allowedExtensions.includes(fileExtension)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid file extension'
        });
      }
      
      next();
    };
  }

  /**
   * Handle validation errors
   */
  static handleValidationErrors() {
    return (req, res, next) => {
      const errors = validationResult(req);
      
      if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(error => ({
          field: error.param,
          message: error.msg,
          value: error.value
        }));
        
        return res.status(400).json({
          success: false,
          errors: errorMessages
        });
      }
      
      next();
    };
  }

  /**
   * Validate and sanitize search query
   */
  static validateSearch() {
    return [
      query('q')
        .optional()
        .isLength({ min: 1, max: 100 })
        .withMessage('Search query must be between 1 and 100 characters')
        .customSanitizer(value => this.sanitizeInput(value))
        .trim()
        .escape()
    ];
  }

  /**
   * Validate JSON payload
   */
  static validateJSON(schema) {
    return (req, res, next) => {
      try {
        // Validate against provided schema
        const { error, value } = schema.validate(req.body, {
          abortEarly: false,
          stripUnknown: true,
          convert: true
        });
        
        if (error) {
          const errors = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }));
          
          return res.status(400).json({
            success: false,
            errors
          });
        }
        
        // Replace body with validated and sanitized value
        req.body = value;
        next();
      } catch (err) {
        return res.status(400).json({
          success: false,
          error: 'Invalid JSON payload'
        });
      }
    };
  }

  /**
   * Prevent SQL injection in raw queries
   */
  static preventSQLInjection(value) {
    if (typeof value !== 'string') {
      return value;
    }
    
    // Remove or escape dangerous SQL patterns
    const patterns = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE|UNION|FROM|WHERE|AND|OR|NOT|NULL|LIKE|INTO|VALUES|TABLE|DATABASE|INDEX|VIEW|PROCEDURE|FUNCTION|TRIGGER|GRANT|REVOKE)\b)/gi,
      /(--|#|\/\*|\*\/|;|'|"|`|\\)/g,
      /(\bx?or\b\s*\d+\s*=\s*\d+)/gi,
      /(\bx?or\b\s*'[^']*'\s*=\s*'[^']*')/gi
    ];
    
    let sanitized = value;
    patterns.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });
    
    return sanitized;
  }

  /**
   * Rate limit specific endpoints
   */
  static validateRateLimit(maxRequests = 100, windowMs = 15 * 60 * 1000) {
    const requestCounts = new Map();
    
    return (req, res, next) => {
      const key = req.ip || req.connection.remoteAddress;
      const now = Date.now();
      
      if (!requestCounts.has(key)) {
        requestCounts.set(key, { count: 1, resetTime: now + windowMs });
        return next();
      }
      
      const record = requestCounts.get(key);
      
      if (now > record.resetTime) {
        record.count = 1;
        record.resetTime = now + windowMs;
        return next();
      }
      
      record.count++;
      
      if (record.count > maxRequests) {
        return res.status(429).json({
          success: false,
          error: 'Too many requests, please try again later'
        });
      }
      
      next();
    };
  }
}

module.exports = ValidationMiddleware;