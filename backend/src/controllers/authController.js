const userService = require('../services/userService');
const { asyncHandler } = require('../middleware/errorHandler');

const authController = {
  // POST /auth/signup
  signup: asyncHandler(async (req, res) => {
    const userData = req.body;
    
    try {
      const user = await userService.createUser(userData);
      const tokens = userService.generateTokens(user);
      
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: {
          user,
          tokens
        }
      });
    } catch (error) {
      // Check for duplicate email error
      if (error.code === '23505') {
        const err = new Error('Email already exists');
        err.status = 409;
        err.code = 'EMAIL_EXISTS';
        throw err;
      }
      throw error;
    }
  }),

  // POST /auth/login
  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    const user = await userService.authenticateUser(email, password);
    const tokens = userService.generateTokens(user);
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user,
        tokens
      }
    });
  }),

  // POST /auth/logout
  logout: asyncHandler(async (req, res) => {
    // In a production app, you would:
    // 1. Add the JWT to a blacklist/revocation list
    // 2. Clear any refresh tokens from database
    // 3. Clear any session data
    
    res.json({
      success: true,
      message: 'Logout successful'
    });
  }),

  // POST /auth/refresh
  refresh: asyncHandler(async (req, res) => {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      const err = new Error('Refresh token required');
      err.status = 400;
      err.code = 'REFRESH_TOKEN_REQUIRED';
      throw err;
    }

    try {
      // In production, verify refresh token and check if it's valid/not revoked
      const jwt = require('jsonwebtoken');
      const config = require('../config/config');
      
      const decoded = jwt.verify(refreshToken, config.jwt.secret);
      const user = await userService.getUserProfile(decoded.userId);
      const tokens = userService.generateTokens(user);
      
      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          tokens
        }
      });
    } catch (error) {
      const err = new Error('Invalid refresh token');
      err.status = 401;
      err.code = 'INVALID_REFRESH_TOKEN';
      throw err;
    }
  }),

  // GET /auth/me
  me: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const user = await userService.getUserProfile(userId);
    
    res.json({
      success: true,
      data: {
        user
      }
    });
  }),

  // POST /auth/forgot-password
  forgotPassword: asyncHandler(async (req, res) => {
    const { email } = req.body;
    
    // In production, this would:
    // 1. Generate a secure reset token
    // 2. Store it in database with expiration
    // 3. Send email with reset link
    
    res.json({
      success: true,
      message: 'Password reset email sent if account exists'
    });
  }),

  // POST /auth/reset-password
  resetPassword: asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;
    
    // In production, this would:
    // 1. Verify the reset token
    // 2. Check if it's not expired
    // 3. Update user's password
    // 4. Invalidate the reset token
    
    res.json({
      success: true,
      message: 'Password reset successful'
    });
  })
};

module.exports = authController;