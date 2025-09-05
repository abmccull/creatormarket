const express = require('express');
const router = express.Router();

const matchController = require('../controllers/matchController');
const { authenticateToken } = require('../middleware/auth');
const { validateSwipeAction, validatePagination } = require('../middleware/validation');

// All match routes require authentication
router.use(authenticateToken);

// Match listing and details
router.get('/', validatePagination, matchController.getMatches);
router.get('/potential', matchController.getPotentialMatches);
router.get('/stats', matchController.getMatchStats);
router.get('/:id', matchController.getMatch);

// Match actions
router.post('/swipe', validateSwipeAction, matchController.swipeAction);

module.exports = router;