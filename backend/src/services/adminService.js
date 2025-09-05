const { supabaseAdmin } = require('../config/database');

class AdminService {
  async getDashboardMetrics(timeframe = '30d') {
    const now = new Date();
    let startDate;

    switch (timeframe) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const [
      userStats,
      matchStats,
      agreementStats,
      revenueStats
    ] = await Promise.all([
      this.getUserStats(startDate),
      this.getMatchStats(startDate),
      this.getAgreementStats(startDate),
      this.getRevenueStats(startDate)
    ]);

    return {
      timeframe,
      period: {
        start: startDate.toISOString(),
        end: now.toISOString()
      },
      users: userStats,
      matches: matchStats,
      agreements: agreementStats,
      revenue: revenueStats,
      platform_health: await this.getPlatformHealth()
    };
  }

  async getUserStats(startDate) {
    // Total users
    const { data: totalUsers } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' });

    // New users in period
    const { data: newUsers } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' })
      .gte('created_at', startDate.toISOString());

    // Users by role
    const { data: creators } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' })
      .eq('role', 'creator');

    const { data: brands } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' })
      .eq('role', 'brand');

    // Active users (users with recent activity)
    const activeThreshold = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    // This would typically check last_active_at field
    const { data: activeUsers } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' })
      .gte('created_at', activeThreshold.toISOString()); // Simplified for demo

    return {
      total: totalUsers?.length || 0,
      new_in_period: newUsers?.length || 0,
      creators: creators?.length || 0,
      brands: brands?.length || 0,
      active_7d: activeUsers?.length || 0,
      growth_rate: this.calculateGrowthRate(totalUsers?.length || 0, newUsers?.length || 0)
    };
  }

  async getMatchStats(startDate) {
    // Total matches
    const { data: totalMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' });

    // New matches in period
    const { data: newMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .gte('created_at', startDate.toISOString());

    // Matches by status
    const { data: pendingMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq('status', 'pending');

    const { data: acceptedMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq('status', 'accepted');

    const { data: rejectedMatches } = await supabaseAdmin
      .from('matches')
      .select('id', { count: 'exact' })
      .eq('status', 'rejected');

    // Average match score
    const { data: scores } = await supabaseAdmin
      .from('matches')
      .select('score');

    const averageScore = scores?.length > 0 
      ? scores.reduce((sum, match) => sum + (match.score || 0), 0) / scores.length 
      : 0;

    const successRate = totalMatches?.length > 0 
      ? ((acceptedMatches?.length || 0) / totalMatches.length * 100).toFixed(2)
      : 0;

    return {
      total: totalMatches?.length || 0,
      new_in_period: newMatches?.length || 0,
      pending: pendingMatches?.length || 0,
      accepted: acceptedMatches?.length || 0,
      rejected: rejectedMatches?.length || 0,
      success_rate: parseFloat(successRate),
      average_score: Math.round(averageScore * 100) / 100
    };
  }

  async getAgreementStats(startDate) {
    // Total agreements
    const { data: totalAgreements } = await supabaseAdmin
      .from('agreements')
      .select('id', { count: 'exact' });

    // New agreements in period
    const { data: newAgreements } = await supabaseAdmin
      .from('agreements')
      .select('id', { count: 'exact' })
      .gte('created_at', startDate.toISOString());

    // Agreements by status
    const { data: draftAgreements } = await supabaseAdmin
      .from('agreements')
      .select('id', { count: 'exact' })
      .eq('terms->>status', 'draft');

    const { data: signedAgreements } = await supabaseAdmin
      .from('agreements')
      .select('id', { count: 'exact' })
      .eq('terms->>status', 'signed');

    const completionRate = totalAgreements?.length > 0
      ? ((signedAgreements?.length || 0) / totalAgreements.length * 100).toFixed(2)
      : 0;

    return {
      total: totalAgreements?.length || 0,
      new_in_period: newAgreements?.length || 0,
      draft: draftAgreements?.length || 0,
      signed: signedAgreements?.length || 0,
      completion_rate: parseFloat(completionRate)
    };
  }

  async getRevenueStats(startDate) {
    // This would integrate with Stripe or payment processor
    // For now, return mock data
    return {
      total_revenue: 25000,
      revenue_in_period: 8500,
      average_deal_size: 1250,
      recurring_revenue: 15000,
      growth_rate: 15.5
    };
  }

  async getPlatformHealth() {
    // Platform health indicators
    const [
      userGrowth,
      matchQuality,
      systemUptime
    ] = await Promise.all([
      this.calculateUserGrowth(),
      this.calculateMatchQuality(),
      this.getSystemUptime()
    ]);

    return {
      user_growth_trend: userGrowth,
      match_quality_score: matchQuality,
      system_uptime: systemUptime,
      api_response_time: await this.getApiResponseTime(),
      error_rate: await this.getErrorRate()
    };
  }

  async getAllUsers(filters = {}, page = 1, limit = 50) {
    const offset = (page - 1) * limit;
    
    let query = supabaseAdmin
      .from('users')
      .select(`
        id,
        email,
        role,
        created_at,
        creators(bio, follower_count, engagement_rate),
        brands(company_name, industry)
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (filters.role) {
      query = query.eq('role', filters.role);
    }

    if (filters.search) {
      query = query.ilike('email', `%${filters.search}%`);
    }

    if (filters.created_after) {
      query = query.gte('created_at', filters.created_after);
    }

    const { data: users, error } = await query;
    
    if (error) throw error;

    // Get total count for pagination
    let countQuery = supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' });

    if (filters.role) {
      countQuery = countQuery.eq('role', filters.role);
    }

    const { data: totalCount } = await countQuery;

    return {
      users,
      pagination: {
        current_page: page,
        total_pages: Math.ceil((totalCount?.length || 0) / limit),
        total_users: totalCount?.length || 0,
        per_page: limit
      }
    };
  }

  async getUserDetails(userId) {
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select(`
        *,
        creators(*),
        brands(*)
      `)
      .eq('id', userId)
      .single();

    if (error || !user) {
      const err = new Error('User not found');
      err.status = 404;
      err.code = 'USER_NOT_FOUND';
      throw err;
    }

    // Get user's matches
    const matchesQuery = user.role === 'creator' 
      ? supabaseAdmin.from('matches').select('*').eq('creator_id', userId)
      : supabaseAdmin.from('matches').select('*').eq('brand_id', userId);

    const { data: matches } = await matchesQuery;

    // Get user's agreements
    const { data: agreements } = await supabaseAdmin
      .from('agreements')
      .select(`
        *,
        matches(creator_id, brand_id)
      `)
      .or(`matches.creator_id.eq.${userId},matches.brand_id.eq.${userId}`);

    return {
      ...user,
      stats: {
        total_matches: matches?.length || 0,
        accepted_matches: matches?.filter(m => m.status === 'accepted').length || 0,
        total_agreements: agreements?.length || 0,
        signed_agreements: agreements?.filter(a => a.terms?.status === 'signed').length || 0
      }
    };
  }

  async updateUserStatus(userId, status, reason) {
    // In a real implementation, this might set an account status
    // For now, we'll log the action
    console.log(`Admin action: User ${userId} status changed to ${status}. Reason: ${reason}`);
    
    return {
      success: true,
      user_id: userId,
      new_status: status,
      updated_at: new Date().toISOString()
    };
  }

  async getSystemLogs(type = 'all', page = 1, limit = 100) {
    // In production, this would fetch from logging service
    // For now, return mock data
    const logs = Array.from({ length: limit }, (_, i) => ({
      id: `log_${Date.now()}_${i}`,
      timestamp: new Date(Date.now() - i * 60000).toISOString(),
      level: ['info', 'warn', 'error'][Math.floor(Math.random() * 3)],
      message: `System log entry ${i + 1}`,
      module: ['auth', 'matching', 'agreements'][Math.floor(Math.random() * 3)],
      user_id: Math.random() > 0.5 ? `user_${Math.floor(Math.random() * 1000)}` : null
    }));

    return {
      logs,
      pagination: {
        current_page: page,
        total_pages: 10, // Mock
        total_logs: 1000, // Mock
        per_page: limit
      }
    };
  }

  // Helper methods
  calculateGrowthRate(total, newInPeriod) {
    if (total === 0) return 0;
    return ((newInPeriod / (total - newInPeriod)) * 100).toFixed(2);
  }

  async calculateUserGrowth() {
    // Calculate week-over-week growth
    const thisWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const lastWeek = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

    const { data: thisWeekUsers } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' })
      .gte('created_at', thisWeek.toISOString());

    const { data: lastWeekUsers } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact' })
      .gte('created_at', lastWeek.toISOString())
      .lt('created_at', thisWeek.toISOString());

    const thisWeekCount = thisWeekUsers?.length || 0;
    const lastWeekCount = lastWeekUsers?.length || 0;

    if (lastWeekCount === 0) return thisWeekCount > 0 ? 'increasing' : 'stable';
    
    const growth = ((thisWeekCount - lastWeekCount) / lastWeekCount) * 100;
    
    if (growth > 10) return 'rapidly_increasing';
    if (growth > 0) return 'increasing';
    if (growth < -10) return 'rapidly_decreasing';
    if (growth < 0) return 'decreasing';
    return 'stable';
  }

  async calculateMatchQuality() {
    const { data: matches } = await supabaseAdmin
      .from('matches')
      .select('score, status');

    if (!matches || matches.length === 0) return 0;

    const acceptedMatches = matches.filter(m => m.status === 'accepted');
    const averageAcceptedScore = acceptedMatches.length > 0
      ? acceptedMatches.reduce((sum, m) => sum + (m.score || 0), 0) / acceptedMatches.length
      : 0;

    return Math.round(averageAcceptedScore * 100);
  }

  async getSystemUptime() {
    // In production, this would check actual system uptime
    return 99.9;
  }

  async getApiResponseTime() {
    // In production, this would get actual metrics
    return 120; // ms
  }

  async getErrorRate() {
    // In production, this would calculate actual error rate
    return 0.1; // percentage
  }
}

module.exports = new AdminService();