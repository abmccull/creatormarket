const express = require('express');
const router = express.Router();

const userService = require('../services/userService');
const { authenticateToken } = require('../middleware/auth');
const { validateSearchCreators, validateSearchBrands } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// All search routes require authentication
router.use(authenticateToken);

// GET /search/creators
router.get('/creators', validateSearchCreators, asyncHandler(async (req, res) => {
  const { 
    minFollowers, 
    maxFollowers, 
    minEngagement, 
    platforms, 
    industries, 
    page = 1, 
    limit = 20 
  } = req.query;

  // For now, return all creators with basic filtering
  // In production, this would implement complex search with filters
  const creators = await userService.getUsersByRole('creator', parseInt(page), parseInt(limit));
  
  res.json({
    success: true,
    data: { 
      creators,
      filters: {
        minFollowers,
        maxFollowers,
        minEngagement,
        platforms,
        industries
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: creators.length
      }
    }
  });
}));

// GET /search/brands
router.get('/brands', validateSearchBrands, asyncHandler(async (req, res) => {
  const { 
    industries, 
    fundingStage, 
    targetAudience, 
    page = 1, 
    limit = 20 
  } = req.query;

  // For now, return all brands with basic filtering
  // In production, this would implement complex search with filters
  const brands = await userService.getUsersByRole('brand', parseInt(page), parseInt(limit));
  
  res.json({
    success: true,
    data: { 
      brands,
      filters: {
        industries,
        fundingStage,
        targetAudience
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: brands.length
      }
    }
  });
}));

module.exports = router;