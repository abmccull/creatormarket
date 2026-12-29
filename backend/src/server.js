const express = require('express');
const cors = require('cors');
const compression = require('compression');
const config = require('./config/config');

// Import middleware
const { helmetConfig, apiLimiter, sanitizeInput, requestLogger, securityHeaders } = require('./middleware/security');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const matchRoutes = require('./routes/matches');
const searchRoutes = require('./routes/search');
const adminRoutes = require('./routes/admin');
const integrationRoutes = require('./routes/integrations');

const app = express();

// Trust proxy for accurate IP addresses behind load balancer
app.set('trust proxy', 1);

// Security middleware
app.use(helmetConfig);
app.use(securityHeaders);

// CORS configuration
app.use(cors({
  origin: config.cors.origin,
  credentials: config.cors.credentials,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Compression and body parsing
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request processing middleware
app.use(requestLogger);
app.use(sanitizeInput);

// Rate limiting
app.use('/api', apiLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    environment: config.server.env
  });
});

// API routes
const apiRouter = express.Router();

// Mount route handlers
apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/matches', matchRoutes);
apiRouter.use('/search', searchRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/integrations', integrationRoutes);

// Mount API router
app.use(`/api/${config.server.apiVersion}`, apiRouter);

// Default API info
app.get('/api', (req, res) => {
  res.json({
    name: 'Creator Market API',
    version: config.server.apiVersion,
    description: 'Backend API for Creator-Brand Equity Partnership Marketplace',
    docs: '/api/docs',
    health: '/health'
  });
});

// 404 handler for unknown routes
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// Start server only when executed directly so tests can import the app.
const PORT = config.server.port;

function startServer() {
  const server = app.listen(PORT, () => {
    console.log(`\nCreator Market API Server`);
    console.log(`Environment: ${config.server.env}`);
    console.log(`Server running on port ${PORT}`);
    console.log(`API Version: ${config.server.apiVersion}`);
    console.log(`API Base URL: http://localhost:${PORT}/api/${config.server.apiVersion}`);
    console.log(`Health Check: http://localhost:${PORT}/health`);
    console.log('\nAvailable Endpoints:');
    console.log('   AUTH: /api/v1/auth/*');
    console.log('   USERS: /api/v1/users/*');
    console.log('   MATCHES: /api/v1/matches/*');
    console.log('   SEARCH: /api/v1/search/*');
    console.log('   ADMIN: /api/v1/admin/*');
    console.log('   INTEGRATIONS: /api/v1/integrations/*');
    console.log('\nServer ready to accept connections\n');
  });

  process.on('SIGTERM', () => {
    console.log('\nSIGTERM received, shutting down gracefully...');
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });

  process.on('SIGINT', () => {
    console.log('\nSIGINT received, shutting down gracefully...');
    server.close(() => {
      console.log('Server closed');
      process.exit(0);
    });
  });

  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
  });

  return server;
}

if (require.main === module) {
  startServer();
}

app.startServer = startServer;
module.exports = app;