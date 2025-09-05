const { v4: uuidv4 } = require('uuid');
const { supabaseAdmin } = require('../config/database');
const config = require('../config/config');

class MatchingService {
  async getMatches(userId, userRole, filters = {}, page = 1, limit = 20) {
    const offset = (page - 1) * limit;
    
    let query = supabaseAdmin
      .from('matches')
      .select(`
        id,
        score,
        status,
        created_at,
        ${userRole === 'creator' ? 'brand_id' : 'creator_id'},
        ${userRole === 'creator' ? 'brands(user_id, company_name, industry)' : 'creators(user_id, bio, follower_count, engagement_rate)'}
      `)
      .eq(userRole === 'creator' ? 'creator_id' : 'brand_id', userId)
      .order('score', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply status filter if provided
    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    const { data: matches, error } = await query;
    
    if (error) throw error;

    return matches;
  }

  async getMatchById(matchId, userId) {
    const { data: match, error } = await supabaseAdmin
      .from('matches')
      .select(`
        *,
        creators(user_id, bio, youtube_id, tiktok_id, follower_count, engagement_rate),
        brands(user_id, company_name, industry, ideal_profile)
      `)
      .eq('id', matchId)
      .single();

    if (error || !match) {
      const err = new Error('Match not found');
      err.status = 404;
      err.code = 'MATCH_NOT_FOUND';
      throw err;
    }

    // Verify user has access to this match
    if (match.creator_id !== userId && match.brand_id !== userId) {
      const err = new Error('Access denied');
      err.status = 403;
      err.code = 'ACCESS_DENIED';
      throw err;
    }

    return match;
  }

  async createMatch(creatorId, brandId) {
    // Check if match already exists
    const { data: existingMatch } = await supabaseAdmin
      .from('matches')
      .select('id')
      .eq('creator_id', creatorId)
      .eq('brand_id', brandId)
      .single();

    if (existingMatch) {
      return existingMatch;
    }

    // Calculate compatibility score
    const score = await this.calculateCompatibilityScore(creatorId, brandId);
    
    const matchId = uuidv4();
    
    const { data: match, error } = await supabaseAdmin
      .from('matches')
      .insert({
        id: matchId,
        creator_id: creatorId,
        brand_id: brandId,
        score,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;

    return match;
  }

  async updateMatchStatus(matchId, userId, action) {
    const match = await this.getMatchById(matchId, userId);
    
    const newStatus = action === 'like' ? 'accepted' : 'rejected';
    
    const { data: updatedMatch, error } = await supabaseAdmin
      .from('matches')
      .update({ status: newStatus })
      .eq('id', matchId)
      .select()
      .single();

    if (error) throw error;

    // If both parties have liked, create negotiation entry
    if (newStatus === 'accepted') {
      await this.initializeNegotiation(matchId);
    }

    return updatedMatch;
  }

  async initializeNegotiation(matchId) {
    const { data: existing } = await supabaseAdmin
      .from('negotiations')
      .select('match_id')
      .eq('match_id', matchId)
      .single();

    if (!existing) {
      const { error } = await supabaseAdmin
        .from('negotiations')
        .insert({
          match_id: matchId,
          messages: [],
          suggested_equity_split: {
            creator_percentage: 50,
            brand_percentage: 50,
            terms: 'Initial 50/50 split proposal'
          }
        });

      if (error) throw error;
    }
  }

  async findPotentialMatches(userId, userRole, limit = 10) {
    let query;
    
    if (userRole === 'creator') {
      // Find brands that might be interested in this creator
      query = supabaseAdmin
        .from('brands')
        .select(`
          user_id,
          company_name,
          industry,
          ideal_profile,
          users(id, email, created_at)
        `)
        .neq('user_id', userId)
        .limit(limit);
    } else {
      // Find creators that might interest this brand
      query = supabaseAdmin
        .from('creators')
        .select(`
          user_id,
          bio,
          youtube_id,
          tiktok_id,
          follower_count,
          engagement_rate,
          users(id, email, created_at)
        `)
        .neq('user_id', userId)
        .limit(limit);
    }

    const { data: potentialMatches, error } = await query;
    
    if (error) throw error;

    // Calculate scores for each potential match
    const scoredMatches = await Promise.all(
      potentialMatches.map(async (match) => {
        const score = userRole === 'creator' 
          ? await this.calculateCompatibilityScore(userId, match.user_id)
          : await this.calculateCompatibilityScore(match.user_id, userId);
        
        return {
          ...match,
          compatibility_score: score
        };
      })
    );

    // Sort by compatibility score
    return scoredMatches.sort((a, b) => b.compatibility_score - a.compatibility_score);
  }

  async calculateCompatibilityScore(creatorId, brandId) {
    try {
      // Get creator data
      const { data: creator } = await supabaseAdmin
        .from('creators')
        .select('follower_count, engagement_rate, youtube_id, tiktok_id')
        .eq('user_id', creatorId)
        .single();

      // Get brand data  
      const { data: brand } = await supabaseAdmin
        .from('brands')
        .select('industry, ideal_profile')
        .eq('user_id', brandId)
        .single();

      if (!creator || !brand) {
        return 0.5; // Default neutral score
      }

      // Placeholder AI scoring algorithm
      // In production, this would call an actual ML service
      return this.placeholderAIScoring(creator, brand);
    } catch (error) {
      console.error('Error calculating compatibility score:', error);
      return 0.5; // Default neutral score on error
    }
  }

  placeholderAIScoring(creator, brand) {
    let score = 0.5; // Base score
    
    // Factor 1: Follower count alignment
    const followerCount = creator.follower_count || 0;
    const idealFollowers = brand.ideal_profile?.min_followers || 1000;
    
    if (followerCount >= idealFollowers) {
      score += 0.2;
    } else {
      score -= 0.1;
    }

    // Factor 2: Engagement rate
    const engagementRate = creator.engagement_rate || 0;
    if (engagementRate > 3) { // Above 3% is good
      score += 0.15;
    } else if (engagementRate > 1) {
      score += 0.05;
    }

    // Factor 3: Platform presence
    const platforms = [];
    if (creator.youtube_id) platforms.push('youtube');
    if (creator.tiktok_id) platforms.push('tiktok');
    
    const preferredPlatforms = brand.ideal_profile?.platforms || [];
    const platformMatch = platforms.some(p => preferredPlatforms.includes(p));
    
    if (platformMatch) {
      score += 0.1;
    }

    // Factor 4: Industry alignment (placeholder)
    const creatorNiches = brand.ideal_profile?.target_niches || [];
    if (creatorNiches.length === 0) {
      score += 0.05; // Neutral if no preferences
    }

    // Factor 5: Random variation to simulate more complex AI
    const randomFactor = (Math.random() - 0.5) * 0.2;
    score += randomFactor;

    // Ensure score is between 0 and 1
    return Math.max(0, Math.min(1, score));
  }

  async getMatchStats(userId, userRole) {
    const { data: totalMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq(userRole === 'creator' ? 'creator_id' : 'brand_id', userId);

    const { data: acceptedMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq(userRole === 'creator' ? 'creator_id' : 'brand_id', userId)
      .eq('status', 'accepted');

    const { data: pendingMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq(userRole === 'creator' ? 'creator_id' : 'brand_id', userId)
      .eq('status', 'pending');

    return {
      total: totalMatches?.length || 0,
      accepted: acceptedMatches?.length || 0,
      pending: pendingMatches?.length || 0,
      rejected: (totalMatches?.length || 0) - (acceptedMatches?.length || 0) - (pendingMatches?.length || 0)
    };
  }
}

module.exports = new MatchingService();