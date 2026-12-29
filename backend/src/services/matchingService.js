const { v4: uuidv4 } = require('uuid');
const { supabaseAdmin } = require('../config/database');
const { scoreCompatibility, canAccessMatch } = require('./compatibilityScore');

class MatchingService {
  async getMatches(userId, userRole, filters = {}, page = 1, limit = 20) {
    const offset = (page - 1) * limit;

    let query = supabaseAdmin
      .from('matches')
      .select(`
        id,
        match_score,
        status,
        created_at,
        ${userRole === 'creator' ? 'brand_id' : 'creator_id'},
        ${userRole === 'creator' ? 'brands(user_id, company_name, industry)' : 'creators(user_id, bio, total_followers, avg_engagement_rate)'}
      `)
      .eq(userRole === 'creator' ? 'creator_id' : 'brand_id', userId)
      .order('match_score', { ascending: false })
      .range(offset, offset + limit - 1);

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
        creators(user_id, bio, youtube_channel_id, tiktok_username, total_followers, avg_engagement_rate),
        brands(user_id, company_name, industry, ideal_creator_profile)
      `)
      .eq('id', matchId)
      .single();

    if (error || !match) {
      const err = new Error('Match not found');
      err.status = 404;
      err.code = 'MATCH_NOT_FOUND';
      throw err;
    }

    if (!canAccessMatch(match, userId)) {
      const err = new Error('Access denied');
      err.status = 403;
      err.code = 'ACCESS_DENIED';
      throw err;
    }

    return match;
  }

  async createMatch(creatorId, brandId) {
    const { data: existingMatch } = await supabaseAdmin
      .from('matches')
      .select('id')
      .eq('creator_id', creatorId)
      .eq('brand_id', brandId)
      .single();

    if (existingMatch) {
      return existingMatch;
    }

    const matchScore = await this.calculateCompatibilityScore(creatorId, brandId);
    const matchId = uuidv4();

    const { data: match, error } = await supabaseAdmin
      .from('matches')
      .insert({
        id: matchId,
        creator_id: creatorId,
        brand_id: brandId,
        match_score: matchScore,
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw error;

    return match;
  }

  async updateMatchStatus(matchId, userId, action) {
    await this.getMatchById(matchId, userId);

    const newStatus = action === 'like' ? 'accepted' : 'rejected';

    const { data: updatedMatch, error } = await supabaseAdmin
      .from('matches')
      .update({ status: newStatus })
      .eq('id', matchId)
      .select()
      .single();

    if (error) throw error;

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
          current_equity_split: {
            creator_percentage: 50,
            brand_percentage: 50
          },
          proposed_terms: {
            terms: 'Initial 50/50 split proposal'
          }
        });

      if (error) throw error;
    }
  }

  async findPotentialMatches(userId, userRole, limit = 10) {
    let query;

    if (userRole === 'creator') {
      query = supabaseAdmin
        .from('brands')
        .select(`
          user_id,
          company_name,
          industry,
          ideal_creator_profile,
          users(id, email, created_at)
        `)
        .neq('user_id', userId)
        .limit(limit);
    } else {
      query = supabaseAdmin
        .from('creators')
        .select(`
          user_id,
          bio,
          youtube_channel_id,
          tiktok_username,
          total_followers,
          avg_engagement_rate,
          users(id, email, created_at)
        `)
        .neq('user_id', userId)
        .limit(limit);
    }

    const { data: potentialMatches, error } = await query;

    if (error) throw error;

    const scoredMatches = await Promise.all(
      (potentialMatches || []).map(async (match) => {
        const score = userRole === 'creator'
          ? await this.calculateCompatibilityScore(userId, match.user_id)
          : await this.calculateCompatibilityScore(match.user_id, userId);

        return {
          ...match,
          compatibility_score: score
        };
      })
    );

    return scoredMatches.sort((a, b) => b.compatibility_score - a.compatibility_score);
  }

  async calculateCompatibilityScore(creatorId, brandId) {
    try {
      const { data: creator } = await supabaseAdmin
        .from('creators')
        .select('total_followers, avg_engagement_rate, youtube_channel_id, tiktok_username')
        .eq('user_id', creatorId)
        .single();

      const { data: brand } = await supabaseAdmin
        .from('brands')
        .select('industry, ideal_creator_profile, preferred_platforms')
        .eq('user_id', brandId)
        .single();

      if (!creator || !brand) {
        return 50;
      }

      return this.placeholderAIScoring(creator, brand);
    } catch (error) {
      console.error('Error calculating compatibility score:', error);
      return 50;
    }
  }

  placeholderAIScoring(creator, brand) {
    return scoreCompatibility(creator, brand);
  }

  async getMatchStats(userId, userRole) {
    const column = userRole === 'creator' ? 'creator_id' : 'brand_id';

    const { data: totalMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq(column, userId);

    const { data: acceptedMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq(column, userId)
      .eq('status', 'accepted');

    const { data: pendingMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq(column, userId)
      .eq('status', 'pending');

    const total = totalMatches?.length || 0;
    const accepted = acceptedMatches?.length || 0;
    const pending = pendingMatches?.length || 0;

    return {
      total,
      accepted,
      pending,
      rejected: total - accepted - pending
    };
  }
}

module.exports = new MatchingService();
