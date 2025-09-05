const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Basic middleware
app.use(cors({
  origin: ['http://localhost:19006', 'http://localhost:3001', 'http://localhost:8081'],
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Creator Market Backend is running',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Creator Market API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Basic API routes for development
app.get('/api/user/profile', (req, res) => {
  res.json({
    id: 1,
    name: 'Demo User',
    email: 'demo@example.com',
    type: 'creator',
    status: 'active'
  });
});

app.get('/api/matches', (req, res) => {
  res.json({
    matches: [
      {
        id: 1,
        name: 'Tech Brand Co.',
        type: 'brand',
        matchScore: 95,
        description: 'Looking for tech content creators'
      },
      {
        id: 2,
        name: 'Fashion Forward',
        type: 'brand',
        matchScore: 88,
        description: 'Fashion and lifestyle partnerships'
      }
    ]
  });
});

app.post('/api/auth/login', (req, res) => {
  res.json({
    success: true,
    message: 'Login successful',
    user: {
      id: 1,
      name: 'Demo User',
      email: req.body.email || 'demo@example.com'
    },
    token: 'demo-jwt-token'
  });
});

app.post('/api/auth/signup', (req, res) => {
  res.json({
    success: true,
    message: 'Signup successful',
    user: {
      id: 1,
      name: req.body.name || 'New User',
      email: req.body.email || 'demo@example.com'
    }
  });
});

// Catch all for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Creator Market Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api: '/api/health',
      auth: '/api/auth/*',
      user: '/api/user/*',
      matches: '/api/matches'
    }
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: err.message
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Creator Market Backend running on http://localhost:${PORT}`);
  console.log(`📚 API Health: http://localhost:${PORT}/api/health`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});

