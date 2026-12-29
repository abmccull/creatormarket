const { supabaseAdmin } = require('../config/database');

class NegotiationService {
  async getNegotiation(matchId, userId) {
    // First verify user has access to this match
    const { data: match, error: matchError } = await supabaseAdmin
      .from('matches')
      .select('creator_id, brand_id, status')
      .eq('id', matchId)
      .single();

    if (matchError || !match) {
      const err = new Error('Match not found');
      err.status = 404;
      err.code = 'MATCH_NOT_FOUND';
      throw err;
    }

    if (match.creator_id !== userId && match.brand_id !== userId) {
      const err = new Error('Access denied');
      err.status = 403;
      err.code = 'ACCESS_DENIED';
      throw err;
    }

    if (match.status !== 'accepted') {
      const err = new Error('Negotiation not available for this match status');
      err.status = 400;
      err.code = 'NEGOTIATION_NOT_AVAILABLE';
      throw err;
    }

    // Get negotiation data
    const { data: negotiation, error } = await supabaseAdmin
      .from('negotiations')
      .select('*')
      .eq('match_id', matchId)
      .single();

    if (error) {
      // If negotiation doesn't exist, create it
      if (error.code === 'PGRST116') {
        return this.createNegotiation(matchId);
      }
      throw error;
    }

    return {
      ...negotiation,
      match: {
        creator_id: match.creator_id,
        brand_id: match.brand_id,
        status: match.status
      }
    };
  }

  async createNegotiation(matchId) {
    const initialEquitySplit = {
      creator_percentage: 50,
      brand_percentage: 50,
      terms: 'Initial equity split proposal - open for discussion',
      proposed_by: null,
      proposed_at: new Date().toISOString()
    };

    const { data: negotiation, error } = await supabaseAdmin
      .from('negotiations')
      .insert({
        match_id: matchId,
        messages: [],
        suggested_equity_split: initialEquitySplit
      })
      .select()
      .single();

    if (error) throw error;

    return negotiation;
  }

  async addMessage(matchId, userId, messageData) {
    const negotiation = await this.getNegotiation(matchId, userId);
    
    const newMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sender_id: userId,
      content: messageData.message || '',
      timestamp: new Date().toISOString(),
      type: 'text'
    };

    const updatedMessages = [...(negotiation.messages || []), newMessage];

    // If equity split is provided, update it
    let updatedEquitySplit = negotiation.suggested_equity_split;
    if (messageData.equitySplit) {
      updatedEquitySplit = {
        ...messageData.equitySplit,
        proposed_by: userId,
        proposed_at: new Date().toISOString()
      };

      // Add system message about equity split update
      const equityMessage = {
        id: `msg_${Date.now() + 1}_${Math.random().toString(36).substr(2, 9)}`,
        sender_id: 'system',
        content: `Equity split updated: ${updatedEquitySplit.creator_percentage}% Creator / ${updatedEquitySplit.brand_percentage}% Brand`,
        timestamp: new Date().toISOString(),
        type: 'equity_update',
        equity_split: updatedEquitySplit
      };

      updatedMessages.push(equityMessage);
    }

    const { data: updated, error } = await supabaseAdmin
      .from('negotiations')
      .update({
        messages: updatedMessages,
        suggested_equity_split: updatedEquitySplit
      })
      .eq('match_id', matchId)
      .select()
      .single();

    if (error) throw error;

    return updated;
  }

  async updateEquitySplit(matchId, userId, equitySplit) {
    const negotiation = await this.getNegotiation(matchId, userId);

    // Validate equity split
    if (equitySplit.creator_percentage + equitySplit.brand_percentage !== 100) {
      const err = new Error('Equity percentages must sum to 100');
      err.status = 400;
      err.code = 'INVALID_EQUITY_SPLIT';
      throw err;
    }

    const updatedEquitySplit = {
      ...equitySplit,
      proposed_by: userId,
      proposed_at: new Date().toISOString()
    };

    // Add system message about the update
    const systemMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      sender_id: 'system',
      content: `Equity split proposal updated: ${updatedEquitySplit.creator_percentage}% Creator / ${updatedEquitySplit.brand_percentage}% Brand`,
      timestamp: new Date().toISOString(),
      type: 'equity_update',
      equity_split: updatedEquitySplit
    };

    const updatedMessages = [...(negotiation.messages || []), systemMessage];

    const { data: updated, error } = await supabaseAdmin
      .from('negotiations')
      .update({
        messages: updatedMessages,
        suggested_equity_split: updatedEquitySplit
      })
      .eq('match_id', matchId)
      .select()
      .single();

    if (error) throw error;

    return updated;
  }

  async getMessageHistory(matchId, userId, page = 1, limit = 50) {
    const negotiation = await this.getNegotiation(matchId, userId);
    
    const messages = negotiation.messages || [];
    const totalMessages = messages.length;
    const totalPages = Math.ceil(totalMessages / limit);
    
    // Get messages for the requested page (most recent first)
    const startIndex = Math.max(0, totalMessages - (page * limit));
    const endIndex = totalMessages - ((page - 1) * limit);
    
    const pageMessages = messages.slice(startIndex, endIndex).reverse();

    return {
      messages: pageMessages,
      pagination: {
        current_page: page,
        total_pages: totalPages,
        total_messages: totalMessages,
        per_page: limit
      }
    };
  }

  async getAISuggestion(matchId, userId) {
    const negotiation = await this.getNegotiation(matchId, userId);
    
    // Get match details for context
    const { data: match, error } = await supabaseAdmin
      .from('matches')
      .select(`
        *,
        creators(total_followers, avg_engagement_rate, youtube_channel_id, tiktok_username),
        brands(company_name, industry, ideal_creator_profile)
      `)
      .eq('id', matchId)
      .single();

    if (error) throw error;

    // Placeholder AI suggestion logic
    // In production, this would call an actual AI service
    const suggestion = this.generatePlaceholderSuggestion(match, negotiation);

    return {
      suggestion,
      context: {
        current_split: negotiation.suggested_equity_split,
        message_count: negotiation.messages?.length || 0,
        match_score: match.match_score
      }
    };
  }

  generatePlaceholderSuggestion(match, negotiation) {
    const creator = match.creators;
    const brand = match.brands;
    const currentSplit = negotiation.suggested_equity_split;

    let suggestions = [];

    // Follower-based suggestions
    if (creator.total_followers > 100000) {
      suggestions.push({
        type: 'equity_adjustment',
        reason: 'High follower count',
        suggestion: 'Consider increasing creator equity to 60-65% due to substantial audience reach',
        confidence: 0.8
      });
    } else if (creator.total_followers < 10000) {
      suggestions.push({
        type: 'equity_adjustment',
        reason: 'Growing audience',
        suggestion: 'Brand could take larger equity share (55-60%) to support growth initiatives',
        confidence: 0.7
      });
    }

    // Engagement-based suggestions
    if (creator.avg_engagement_rate > 5) {
      suggestions.push({
        type: 'value_proposition',
        reason: 'High engagement rate',
        suggestion: 'Creator demonstrates strong audience connection - valuable for brand partnerships',
        confidence: 0.9
      });
    }

    // Industry alignment suggestions
    if (brand.industry) {
      suggestions.push({
        type: 'partnership_terms',
        reason: 'Industry expertise',
        suggestion: `Consider ${brand.industry}-specific partnership terms and performance metrics`,
        confidence: 0.6
      });
    }

    // Default suggestion if no specific recommendations
    if (suggestions.length === 0) {
      suggestions.push({
        type: 'general',
        reason: 'Balanced partnership',
        suggestion: 'Current 50/50 split provides balanced risk and reward sharing',
        confidence: 0.5
      });
    }

    return {
      recommendations: suggestions,
      fair_value_range: {
        creator_min: Math.max(30, currentSplit.creator_percentage - 15),
        creator_max: Math.min(70, currentSplit.creator_percentage + 15),
        brand_min: Math.max(30, currentSplit.brand_percentage - 15),
        brand_max: Math.min(70, currentSplit.brand_percentage + 15)
      },
      next_steps: [
        'Define specific partnership deliverables',
        'Set performance milestones and metrics',
        'Establish timeline for equity vesting',
        'Agree on decision-making structure'
      ]
    };
  }

  async markMessageAsRead(matchId, userId, messageId) {
    // This would typically update a read status for messages
    // For now, we'll just return success
    return { success: true, message_id: messageId };
  }
}

module.exports = new NegotiationService();