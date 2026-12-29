require('dotenv').config();

function resolveJwtSecret() {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  if ((process.env.NODE_ENV || 'development') === 'test') {
    return 'test-jwt-secret-min-32-characters-long';
  }

  throw new Error('JWT_SECRET environment variable is required');
}

const config = {
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    apiVersion: process.env.API_VERSION || 'v1'
  },
  
  jwt: {
    secret: resolveJwtSecret(),
    expiresIn: process.env.JWT_EXPIRES_IN || process.env.JWT_EXPIRE || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || process.env.JWT_REFRESH_EXPIRE || '7d'
  },
  
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 12,
    rateLimit: {
      windowMs: parseInt(process.env.API_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
      max: parseInt(process.env.API_RATE_LIMIT_MAX_REQUESTS) || 100
    }
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : ['http://localhost:5173', 'http://localhost:3001'],
    credentials: process.env.CORS_CREDENTIALS === 'true'
  },
  
  supabase: {
    url: process.env.SUPABASE_URL,
    anonKey: process.env.SUPABASE_ANON_KEY,
    serviceKey: process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  },
  
  thirdParty: {
    youtube: {
      apiKey: process.env.YOUTUBE_API_KEY,
      clientId: process.env.YOUTUBE_CLIENT_ID,
      clientSecret: process.env.YOUTUBE_CLIENT_SECRET,
      redirectUri: process.env.YOUTUBE_REDIRECT_URI || 'http://localhost:3000/api/v1/integrations/youtube/callback'
    },
    tiktok: {
      apiKey: process.env.TIKTOK_API_KEY,
      clientKey: process.env.TIKTOK_CLIENT_KEY,
      clientSecret: process.env.TIKTOK_CLIENT_SECRET,
      redirectUri: process.env.TIKTOK_REDIRECT_URI || 'http://localhost:3000/api/v1/integrations/tiktok/callback'
    },
    docusign: {
      integrationKey: process.env.DOCUSIGN_INTEGRATION_KEY,
      clientSecret: process.env.DOCUSIGN_CLIENT_SECRET,
      accountId: process.env.DOCUSIGN_ACCOUNT_ID,
      basePath: process.env.DOCUSIGN_BASE_PATH || 'https://demo.docusign.net/restapi',
      redirectUri: process.env.DOCUSIGN_REDIRECT_URI || 'http://localhost:3000/api/v1/integrations/docusign/callback',
      webhookSecret: process.env.DOCUSIGN_WEBHOOK_SECRET
    },
    hellosign: {
      apiKey: process.env.HELLOSIGN_API_KEY,
      clientId: process.env.HELLOSIGN_CLIENT_ID,
      webhookSecret: process.env.HELLOSIGN_WEBHOOK_SECRET
    },
    carta: {
      apiKey: process.env.CARTA_API_KEY,
      baseUrl: process.env.CARTA_BASE_URL || 'https://api.carta.com',
      webhookSecret: process.env.CARTA_WEBHOOK_SECRET
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY,
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
      connectWebhookSecret: process.env.STRIPE_CONNECT_WEBHOOK_SECRET
    }
  },
  
  ai: {
    scoringEndpoint: process.env.AI_SCORING_ENDPOINT || 'http://localhost:5000/score',
    apiKey: process.env.AI_SCORING_API_KEY
  },
  
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    uploadPath: process.env.UPLOAD_PATH || './uploads',
    allowedTypes: process.env.ALLOWED_FILE_TYPES ? 
      process.env.ALLOWED_FILE_TYPES.split(',') : 
      ['image/jpeg', 'image/png', 'application/pdf']
  },
  
  monitoring: {
    sentryDsn: process.env.SENTRY_DSN,
    logLevel: process.env.LOG_LEVEL || 'info'
  }
};

// Validate required environment variables in production
if (config.server.env === 'production') {
  const requiredEnvVars = [
    'JWT_SECRET',
    'SUPABASE_URL',
    'SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_KEY'
  ];
  
  const missingVars = requiredEnvVars.filter((varName) => {
    if (varName === 'SUPABASE_SERVICE_KEY') {
      return !process.env.SUPABASE_SERVICE_KEY && !process.env.SUPABASE_SERVICE_ROLE_KEY;
    }
    return !process.env[varName];
  });
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
}

module.exports = config;