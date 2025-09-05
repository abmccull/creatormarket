const crypto = require('crypto');

// Security Configuration for SOC 2 Compliance
module.exports = {
  // JWT Configuration
  jwt: {
    accessTokenSecret: process.env.JWT_ACCESS_SECRET || crypto.randomBytes(64).toString('hex'),
    refreshTokenSecret: process.env.JWT_REFRESH_SECRET || crypto.randomBytes(64).toString('hex'),
    accessTokenExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshTokenExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
    algorithm: 'HS256',
    issuer: 'creatormarket-api',
    audience: 'creatormarket-app'
  },

  // Password Policy
  password: {
    minLength: 12,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    specialChars: '!@#$%^&*()_+-=[]{}|;:,.<>?',
    preventCommonPasswords: true,
    preventUserInfoInPassword: true,
    bcryptRounds: 12,
    passwordHistory: 5,
    maxLoginAttempts: 5,
    lockoutDuration: 30 * 60 * 1000, // 30 minutes
    passwordResetTokenExpiry: 60 * 60 * 1000 // 1 hour
  },

  // Session Configuration
  session: {
    secret: process.env.SESSION_SECRET || crypto.randomBytes(64).toString('hex'),
    name: 'cm_session',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'strict',
      domain: process.env.COOKIE_DOMAIN || undefined
    },
    rolling: true
  },

  // CORS Configuration
  cors: {
    origin: function(origin, callback) {
      const allowedOrigins = process.env.ALLOWED_ORIGINS 
        ? process.env.ALLOWED_ORIGINS.split(',')
        : ['http://localhost:3000', 'http://localhost:3001'];
      
      // Allow requests with no origin (mobile apps)
      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-Request-ID'],
    exposedHeaders: ['X-Total-Count', 'X-Page-Count'],
    maxAge: 86400 // 24 hours
  },

  // Rate Limiting
  rateLimit: {
    general: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
      skipSuccessfulRequests: false
    },
    auth: {
      windowMs: 15 * 60 * 1000,
      max: 5, // 5 login attempts per 15 minutes
      skipFailedRequests: false
    },
    api: {
      windowMs: 1 * 60 * 1000, // 1 minute
      max: 60 // 60 requests per minute for API endpoints
    },
    upload: {
      windowMs: 15 * 60 * 1000,
      max: 10 // 10 file uploads per 15 minutes
    }
  },

  // File Upload Security
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf', '.doc', '.docx'],
    uploadPath: process.env.UPLOAD_PATH || './uploads',
    scanForViruses: true,
    preserveExtension: true,
    createThumbnails: true,
    thumbnailSize: { width: 200, height: 200 }
  },

  // Content Security Policy
  csp: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
      connectSrc: ["'self'", 'https://api.supabase.co', 'wss://'],
      mediaSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameSrc: ["'self'", 'https://www.youtube.com', 'https://player.vimeo.com'],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
    },
    reportUri: '/api/csp-report'
  },

  // Security Headers
  headers: {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    'X-DNS-Prefetch-Control': 'off',
    'X-Download-Options': 'noopen',
    'X-Permitted-Cross-Domain-Policies': 'none'
  },

  // Encryption Configuration
  encryption: {
    algorithm: 'aes-256-gcm',
    keyDerivation: 'pbkdf2',
    iterations: 100000,
    saltLength: 32,
    tagLength: 16,
    ivLength: 16
  },

  // Audit Configuration
  audit: {
    enabled: true,
    logLevel: 'info',
    logPath: process.env.AUDIT_LOG_PATH || './logs/audit',
    retentionDays: 90,
    includeRequestBody: false,
    includeResponseBody: false,
    sensitiveFields: ['password', 'token', 'ssn', 'creditCard', 'cvv', 'pin'],
    events: [
      'login',
      'logout',
      'register',
      'password_reset',
      'password_change',
      'profile_update',
      'permission_change',
      'data_export',
      'data_deletion',
      'agreement_signed',
      'payment_processed'
    ]
  },

  // GDPR/CCPA Compliance
  privacy: {
    dataRetentionDays: 365 * 3, // 3 years
    allowDataExport: true,
    allowDataDeletion: true,
    anonymizeInactiveAfterDays: 365 * 2, // 2 years
    cookieConsentRequired: true,
    dataProcessingAgreementRequired: true
  },

  // Two-Factor Authentication
  twoFactor: {
    enabled: true,
    issuer: 'CreatorMarket',
    algorithm: 'sha256',
    digits: 6,
    period: 30,
    window: 2,
    backupCodesCount: 10
  },

  // API Security
  api: {
    requireApiKey: false,
    apiKeyHeader: 'X-API-Key',
    signatureHeader: 'X-Signature',
    timestampHeader: 'X-Timestamp',
    maxTimestampAge: 5 * 60 * 1000, // 5 minutes
    requireHttps: process.env.NODE_ENV === 'production'
  },

  // Database Security
  database: {
    enableSSL: process.env.NODE_ENV === 'production',
    connectionTimeout: 30000,
    statementTimeout: 30000,
    queryTimeout: 30000,
    enableQueryLogging: process.env.NODE_ENV !== 'production',
    maxConnections: 20,
    enableRowLevelSecurity: true
  },

  // Monitoring & Alerting
  monitoring: {
    enableSecurityMonitoring: true,
    alertOnSuspiciousActivity: true,
    alertChannels: ['email', 'slack'],
    suspiciousPatterns: [
      'sql injection attempt',
      'xss attempt',
      'directory traversal',
      'unauthorized access',
      'brute force attempt'
    ]
  }
};