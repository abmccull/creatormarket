const matchingService = require('../services/matchingService');
const { asyncHandler } = require('../middleware/errorHandler');

const matchController = {
  // GET /matches
  getMatches: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { status, page = 1, limit = 20 } = req.query;
    
    const filters = {};
    if (status) filters.status = status;
    
    const matches = await matchingService.getMatches(
      userId, 
      userRole, 
      filters, 
      parseInt(page), 
      parseInt(limit)
    );
    
    res.json({
      success: true,
      data: { matches }
    });
  }),

  // GET /matches/:id
  getMatch: asyncHandler(async (req, res) => {
    const { id: matchId } = req.params;
    const userId = req.user.id;
    
    const match = await matchingService.getMatchById(matchId, userId);
    
    res.json({
      success: true,
      data: { match }
    });
  }),

  // POST /matches/swipe
  swipeAction: asyncHandler(async (req, res) => {
    const { action, targetId } = req.body;
    const userId = req.user.id;
    const userRole = req.user.role;
    
    let match;
    
    if (action === 'like') {
      // Create or update match
      if (userRole === 'creator') {
        match = await matchingService.createMatch(userId, targetId);
      } else {
        match = await matchingService.createMatch(targetId, userId);
      }
      
      // Update match status
      match = await matchingService.updateMatchStatus(match.id, userId, action);
    }
    
    res.json({
      success: true,
      message: `${action} action recorded`,
      data: { match }
    });
  }),

  // GET /matches/potential
  getPotentialMatches: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { limit = 10 } = req.query;
    
    const potentialMatches = await matchingService.findPotentialMatches(
      userId, 
      userRole, 
      parseInt(limit)
    );
    
    res.json({
      success: true,
      data: { potential_matches: potentialMatches }
    });
  }),

  // GET /matches/stats
  getMatchStats: asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const userRole = req.user.role;
    
    const stats = await matchingService.getMatchStats(userId, userRole);
    
    res.json({
      success: true,
      data: { stats }
    });
  })
};

module.exports = matchController;