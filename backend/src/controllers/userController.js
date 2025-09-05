const userService = require('../services/userService');
const { asyncHandler } = require('../middleware/errorHandler');

const userController = {
  // GET /users/me
  getProfile: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const user = await userService.getUserProfile(userId);
    
    res.json({
      success: true,
      data: { user }
    });
  }),

  // PUT /users/me
  updateProfile: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const updateData = req.body;
    
    const user = await userService.updateUserProfile(userId, updateData);
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user }
    });
  }),

  // POST /users/me/connect
  connectSocial: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const socialData = req.body;
    
    // Verify user is a creator
    if (req.user.role !== 'creator') {
      const err = new Error('Only creators can connect social accounts');
      err.status = 403;
      err.code = 'CREATORS_ONLY';
      throw err;
    }
    
    const user = await userService.connectSocialAccount(userId, socialData);
    
    res.json({
      success: true,
      message: 'Social account connected successfully',
      data: { user }
    });
  })
};

module.exports = userController;