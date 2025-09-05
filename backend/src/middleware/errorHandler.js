const config = require('../config/config');

const errorHandler = (err, req, res, next) => {
  console.error('Error caught by error handler:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });

  // Default error
  let error = {
    message: 'Internal Server Error',
    status: 500,
    code: 'INTERNAL_ERROR'
  };

  // Validation errors (Joi)
  if (err.isJoi) {
    error = {
      message: 'Validation Error',
      status: 400,
      code: 'VALIDATION_ERROR',
      details: err.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }))
    };
  }

  // Supabase errors
  if (err.code && err.code.startsWith('23')) {
    if (err.code === '23505') { // Unique violation
      error = {
        message: 'Resource already exists',
        status: 409,
        code: 'RESOURCE_EXISTS'
      };
    } else if (err.code === '23503') { // Foreign key violation
      error = {
        message: 'Referenced resource not found',
        status: 400,
        code: 'REFERENCE_ERROR'
      };
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = {
      message: 'Invalid token',
      status: 401,
      code: 'AUTH_TOKEN_INVALID'
    };
  } else if (err.name === 'TokenExpiredError') {
    error = {
      message: 'Token expired',
      status: 401,
      code: 'AUTH_TOKEN_EXPIRED'
    };
  }

  // Custom application errors
  if (err.status && err.code) {
    error = {
      message: err.message,
      status: err.status,
      code: err.code,
      ...(err.details && { details: err.details })
    };
  }

  // Don't expose internal errors in production
  if (config.server.env === 'production' && error.status === 500) {
    error.message = 'Internal Server Error';
    delete error.details;
  }

  res.status(error.status).json({
    error: error.message,
    code: error.code,
    ...(error.details && { details: error.details }),
    ...(config.server.env === 'development' && {
      stack: err.stack,
      originalError: err.message
    })
  });
};

// 404 handler
const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'ENDPOINT_NOT_FOUND',
    path: req.path,
    method: req.method
  });
};

// Async error wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};