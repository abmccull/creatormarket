const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { authLimiter } = require('../middleware/security');
const { 
  validateSignup, 
  validateLogin, 
  validate, 
  schemas 
} = require('../middleware/validation');

// Apply rate limiting to all auth routes
router.use(authLimiter);

// Public routes
router.post('/signup', validateSignup, authController.signup);
router.post('/login', validateLogin, authController.login);
router.post('/logout', authController.logout);
router.post('/refresh', 
  validate(schemas.refreshToken || {
    refreshToken: require('joi').string().required()
  }), 
  authController.refresh
);

// Password reset routes
router.post('/forgot-password', 
  validate(schemas.forgotPassword || {
    email: require('joi').string().email().required()
  }), 
  authController.forgotPassword
);

router.post('/reset-password', 
  validate(schemas.resetPassword || {
    token: require('joi').string().required(),
    newPassword: require('joi').string().min(8).max(128).required()
  }), 
  authController.resetPassword
);

// Protected routes
router.get('/me', authenticateToken, authController.me);

module.exports = router;