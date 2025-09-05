const express = require('express');
const router = express.Router();

const adminService = require('../services/adminService');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { validatePagination } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// All admin routes require admin authentication
router.use(authenticateToken);
router.use(requireRole('admin'));

// GET /admin/metrics
router.get('/metrics', asyncHandler(async (req, res) => {
  const { timeframe = '30d' } = req.query;
  
  const metrics = await adminService.getDashboardMetrics(timeframe);
  
  res.json({
    success: true,
    data: { metrics }
  });
}));

// GET /admin/users
router.get('/users', validatePagination, asyncHandler(async (req, res) => {
  const { 
    role, 
    search, 
    created_after, 
    page = 1, 
    limit = 50 
  } = req.query;
  
  const filters = {};
  if (role) filters.role = role;
  if (search) filters.search = search;
  if (created_after) filters.created_after = created_after;
  
  const result = await adminService.getAllUsers(
    filters, 
    parseInt(page), 
    parseInt(limit)
  );
  
  res.json({
    success: true,
    data: result
  });
}));

// GET /admin/users/:id
router.get('/users/:id', asyncHandler(async (req, res) => {
  const { id: userId } = req.params;
  
  const userDetails = await adminService.getUserDetails(userId);
  
  res.json({
    success: true,
    data: { user: userDetails }
  });
}));

// POST /admin/users/:id/status
router.post('/users/:id/status', asyncHandler(async (req, res) => {
  const { id: userId } = req.params;
  const { status, reason } = req.body;
  
  const result = await adminService.updateUserStatus(userId, status, reason);
  
  res.json({
    success: true,
    message: 'User status updated',
    data: result
  });
}));

// GET /admin/logs
router.get('/logs', asyncHandler(async (req, res) => {
  const { type = 'all', page = 1, limit = 100 } = req.query;
  
  const logs = await adminService.getSystemLogs(
    type, 
    parseInt(page), 
    parseInt(limit)
  );
  
  res.json({
    success: true,
    data: logs
  });
}));

module.exports = router;