const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');
const { validateUpdateProfile, validateConnectSocial } = require('../middleware/validation');

// All user routes require authentication
router.use(authenticateToken);

// Profile routes
router.get('/me', userController.getProfile);
router.put('/me', validateUpdateProfile, userController.updateProfile);

// Social account connection (creators only)
router.post('/me/connect', validateConnectSocial, userController.connectSocial);

module.exports = router;