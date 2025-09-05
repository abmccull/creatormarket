const BaseIntegration = require('../shared/BaseIntegration');
const OAuthHandler = require('../shared/OAuthHandler');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * TikTok API integration service for creator analytics and profile management
 * Handles OAuth 2.0, account linking, profile metrics, and video performance data
 */
class TikTokService extends BaseIntegration {
  constructor() {
    super(config.thirdParty.tiktok, 'TikTok');
    
    this.baseUrl = 'https://open-api.tiktok.com';
    this.oauthHandler = new TikTokOAuthHandler(this.config);
    
    // Set up default headers
    this.httpClient.defaults.baseURL = this.baseUrl;
  }

  /**
   * Initialize OAuth flow for account linking
   */
  async initializeOAuth(userId, scopes = ['user.info.basic', 'video.list', 'video.insights']) {
    return this.oauthHandler.generateAuthUrl(userId, { 
      scope: scopes.join(','),
      response_type: 'code'
    });
  }

  /**
   * Complete OAuth flow and store tokens
   */
  async completeOAuth(code, state, userId) {
    const tokenData = await this.oauthHandler.exchangeCodeForToken(code, state, userId);
    
    // Get user profile information
    const userInfo = await this.getUserInfo(tokenData.accessToken);
    
    return {
      tokenData,
      userInfo
    };
  }

  /**
   * Get user profile information
   */
  async getUserInfo(accessToken) {
    try {
      const response = await this.makeRequest({
        method: 'POST',
        url: '/v2/user/info/',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        data: {
          fields: ['open_id', 'union_id', 'avatar_url', 'display_name', 'bio_description', 'profile_deep_link', 'is_verified', 'follower_count', 'following_count', 'likes_count', 'video_count']
        }
      });

      if (response.error && response.error.code !== 'ok') {
        throw new Error(`TikTok API Error: ${response.error.message}`);
      }

      const userData = response.data.user;

      logger.info('Retrieved TikTok user info', {
        openId: userData.open_id,
        displayName: userData.display_name
      });

      return {
        openId: userData.open_id,
        unionId: userData.union_id,
        displayName: userData.display_name,
        avatarUrl: userData.avatar_url,
        bioDescription: userData.bio_description,
        profileDeepLink: userData.profile_deep_link,
        isVerified: userData.is_verified,
        followerCount: userData.follower_count,
        followingCount: userData.following_count,
        likesCount: userData.likes_count,
        videoCount: userData.video_count
      };
    } catch (error) {
      logger.error('Failed to get TikTok user info', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get user's video list
   */
  async getUserVideos(accessToken, options = {}) {
    try {
      const defaultOptions = {
        max_count: 20,
        cursor: 0
      };

      const params = { ...defaultOptions, ...options };

      const response = await this.makeRequest({
        method: 'POST',
        url: '/v2/video/list/',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        data: {
          max_count: params.max_count,
          cursor: params.cursor,
          fields: [
            'id', 'title', 'video_description', 'duration', 'cover_image_url',
            'share_url', 'embed_html', 'embed_link', 'create_time', 'like_count',
            'comment_count', 'share_count', 'view_count'
          ]
        }
      });

      if (response.error && response.error.code !== 'ok') {
        throw new Error(`TikTok API Error: ${response.error.message}`);
      }

      const videos = response.data.videos.map(video => ({
        id: video.id,
        title: video.title,
        description: video.video_description,
        duration: video.duration,
        coverImageUrl: video.cover_image_url,
        shareUrl: video.share_url,
        embedHtml: video.embed_html,
        embedLink: video.embed_link,
        createTime: new Date(video.create_time * 1000).toISOString(),
        metrics: {
          likeCount: video.like_count,
          commentCount: video.comment_count,
          shareCount: video.share_count,
          viewCount: video.view_count
        }
      }));

      logger.info('Retrieved TikTok user videos', {
        videoCount: videos.length,
        hasMore: response.data.has_more,
        cursor: response.data.cursor
      });

      return {
        videos,
        hasMore: response.data.has_more,
        cursor: response.data.cursor
      };
    } catch (error) {
      logger.error('Failed to get TikTok user videos', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get video insights/analytics
   */
  async getVideoInsights(accessToken, videoIds, options = {}) {
    try {
      const defaultOptions = {
        fields: [
          'like_count', 'comment_count', 'share_count', 'view_count',
          'profile_view_count', 'reach', 'video_view_count_7d',
          'video_view_count_28d', 'full_video_watched_rate',
          'total_time_watched', 'average_time_watched'
        ]
      };

      const params = { ...defaultOptions, ...options };
      const videoIdsArray = Array.isArray(videoIds) ? videoIds : [videoIds];

      const response = await this.makeRequest({
        method: 'POST',
        url: '/v2/video/insights/',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        data: {
          video_ids: videoIdsArray,
          fields: params.fields
        }
      });

      if (response.error && response.error.code !== 'ok') {
        throw new Error(`TikTok API Error: ${response.error.message}`);
      }

      const insights = response.data.videos.map(video => ({
        videoId: video.video_id,
        metrics: {
          likeCount: video.like_count,
          commentCount: video.comment_count,
          shareCount: video.share_count,
          viewCount: video.view_count,
          profileViewCount: video.profile_view_count,
          reach: video.reach,
          videoViewCount7d: video.video_view_count_7d,
          videoViewCount28d: video.video_view_count_28d,
          fullVideoWatchedRate: video.full_video_watched_rate,
          totalTimeWatched: video.total_time_watched,
          averageTimeWatched: video.average_time_watched
        }
      }));

      logger.info('Retrieved TikTok video insights', {
        videoCount: insights.length
      });

      return insights;
    } catch (error) {
      logger.error('Failed to get TikTok video insights', {
        error: error.message,
        videoIds
      });
      throw error;
    }
  }

  /**
   * Get user's profile analytics
   */
  async getUserAnalytics(accessToken, options = {}) {
    try {
      const defaultOptions = {
        fields: [
          'follower_count', 'following_count', 'likes_count', 'video_count',
          'profile_view_count', 'profile_view_count_7d', 'profile_view_count_28d'
        ]
      };

      const params = { ...defaultOptions, ...options };

      const response = await this.makeRequest({
        method: 'POST',
        url: '/v2/user/insights/',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        data: {
          fields: params.fields
        }
      });

      if (response.error && response.error.code !== 'ok') {
        throw new Error(`TikTok API Error: ${response.error.message}`);
      }

      const analytics = response.data.user;

      logger.info('Retrieved TikTok user analytics', {
        followerCount: analytics.follower_count,
        videoCount: analytics.video_count
      });

      return {
        followerCount: analytics.follower_count,
        followingCount: analytics.following_count,
        likesCount: analytics.likes_count,
        videoCount: analytics.video_count,
        profileViewCount: analytics.profile_view_count,
        profileViewCount7d: analytics.profile_view_count_7d,
        profileViewCount28d: analytics.profile_view_count_28d
      };
    } catch (error) {
      logger.error('Failed to get TikTok user analytics', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Get follower demographics (if available through business API)
   */
  async getFollowerDemographics(accessToken, options = {}) {
    try {
      // Note: This might require TikTok for Business API access
      const response = await this.makeRequest({
        method: 'POST',
        url: '/v2/user/audience_insights/',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        data: {
          fields: ['gender_distribution', 'age_distribution', 'territory_distribution']
        }
      });

      if (response.error && response.error.code !== 'ok') {
        // This endpoint might not be available for all accounts
        logger.warn('TikTok audience insights not available', {
          error: response.error.message
        });
        return null;
      }

      const demographics = response.data.audience;

      return {
        genderDistribution: demographics.gender_distribution,
        ageDistribution: demographics.age_distribution,
        territoryDistribution: demographics.territory_distribution
      };
    } catch (error) {
      logger.warn('Failed to get TikTok follower demographics', {
        error: error.message
      });
      // Demographics might not be available for all accounts
      return null;
    }
  }

  /**
   * Get trending hashtags (if available)
   */
  async getTrendingHashtags(accessToken, options = {}) {
    try {
      const defaultOptions = {
        count: 20,
        cursor: 0
      };

      const params = { ...defaultOptions, ...options };

      const response = await this.makeRequest({
        method: 'POST',
        url: '/v2/hashtag/trending/',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        data: {
          count: params.count,
          cursor: params.cursor
        }
      });

      if (response.error && response.error.code !== 'ok') {
        throw new Error(`TikTok API Error: ${response.error.message}`);
      }

      const hashtags = response.data.hashtags.map(hashtag => ({
        name: hashtag.hashtag_name,
        videoCount: hashtag.video_count,
        viewCount: hashtag.view_count
      }));

      return {
        hashtags,
        hasMore: response.data.has_more,
        cursor: response.data.cursor
      };
    } catch (error) {
      logger.error('Failed to get TikTok trending hashtags', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Search for videos by hashtag
   */
  async searchByHashtag(accessToken, hashtag, options = {}) {
    try {
      const defaultOptions = {
        count: 20,
        cursor: 0
      };

      const params = { ...defaultOptions, ...options };

      const response = await this.makeRequest({
        method: 'POST',
        url: '/v2/hashtag/videos/',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        data: {
          hashtag_name: hashtag,
          count: params.count,
          cursor: params.cursor,
          fields: ['id', 'title', 'cover_image_url', 'share_url', 'create_time']
        }
      });

      if (response.error && response.error.code !== 'ok') {
        throw new Error(`TikTok API Error: ${response.error.message}`);
      }

      const videos = response.data.videos.map(video => ({
        id: video.id,
        title: video.title,
        coverImageUrl: video.cover_image_url,
        shareUrl: video.share_url,
        createTime: new Date(video.create_time * 1000).toISOString()
      }));

      return {
        videos,
        hasMore: response.data.has_more,
        cursor: response.data.cursor
      };
    } catch (error) {
      logger.error('Failed to search TikTok videos by hashtag', {
        error: error.message,
        hashtag
      });
      throw error;
    }
  }

  /**
   * Get comprehensive creator profile data
   */
  async getCreatorProfile(accessToken) {
    try {
      // Get basic user info
      const userInfo = await this.getUserInfo(accessToken);
      
      // Get user analytics
      const analytics = await this.getUserAnalytics(accessToken);
      
      // Get recent videos
      const videosData = await this.getUserVideos(accessToken, { max_count: 10 });
      
      // Get demographics if available
      const demographics = await this.getFollowerDemographics(accessToken);

      // Calculate engagement metrics
      const engagementMetrics = this.calculateEngagementMetrics(analytics, videosData.videos);

      return {
        profile: userInfo,
        analytics: {
          ...analytics,
          engagement: engagementMetrics
        },
        recentVideos: videosData.videos,
        demographics,
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to get TikTok creator profile', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Calculate engagement metrics
   */
  calculateEngagementMetrics(analytics, videos) {
    if (!videos || videos.length === 0) {
      return {
        averageEngagementRate: 0,
        averageViewCount: 0,
        averageLikeCount: 0,
        averageCommentCount: 0,
        averageShareCount: 0
      };
    }

    const totalViews = videos.reduce((sum, video) => sum + (video.metrics.viewCount || 0), 0);
    const totalLikes = videos.reduce((sum, video) => sum + (video.metrics.likeCount || 0), 0);
    const totalComments = videos.reduce((sum, video) => sum + (video.metrics.commentCount || 0), 0);
    const totalShares = videos.reduce((sum, video) => sum + (video.metrics.shareCount || 0), 0);

    const averageViewCount = totalViews / videos.length;
    const averageLikeCount = totalLikes / videos.length;
    const averageCommentCount = totalComments / videos.length;
    const averageShareCount = totalShares / videos.length;

    // Calculate engagement rate (likes + comments + shares) / views
    const totalEngagements = totalLikes + totalComments + totalShares;
    const averageEngagementRate = totalViews > 0 ? (totalEngagements / totalViews) * 100 : 0;

    return {
      averageEngagementRate: parseFloat(averageEngagementRate.toFixed(2)),
      averageViewCount: Math.round(averageViewCount),
      averageLikeCount: Math.round(averageLikeCount),
      averageCommentCount: Math.round(averageCommentCount),
      averageShareCount: Math.round(averageShareCount)
    };
  }

  /**
   * Batch import video data with insights
   */
  async batchImportVideoData(accessToken, options = {}) {
    try {
      const allVideos = [];
      let cursor = 0;
      let hasMore = true;

      // Get all videos in batches
      while (hasMore && allVideos.length < (options.maxVideos || 100)) {
        const videosData = await this.getUserVideos(accessToken, {
          max_count: 20,
          cursor
        });

        allVideos.push(...videosData.videos);
        hasMore = videosData.hasMore;
        cursor = videosData.cursor;

        // Add delay to respect rate limits
        if (hasMore) {
          await this.delay(1000);
        }
      }

      // Get insights for videos in batches (API might have limits)
      const videosWithInsights = [];
      const batchSize = 10;

      for (let i = 0; i < allVideos.length; i += batchSize) {
        const batch = allVideos.slice(i, i + batchSize);
        const videoIds = batch.map(video => video.id);

        try {
          const insights = await this.getVideoInsights(accessToken, videoIds);
          
          // Merge insights with video data
          const mergedBatch = batch.map(video => {
            const insight = insights.find(ins => ins.videoId === video.id);
            return {
              ...video,
              insights: insight ? insight.metrics : null
            };
          });

          videosWithInsights.push(...mergedBatch);
        } catch (error) {
          logger.warn('Failed to get insights for video batch', {
            error: error.message,
            batchStart: i
          });
          
          // Add videos without insights
          videosWithInsights.push(...batch.map(video => ({
            ...video,
            insights: null
          })));
        }

        // Add delay between batches
        if (i + batchSize < allVideos.length) {
          await this.delay(1000);
        }
      }

      logger.info('Completed TikTok batch video import', {
        totalVideos: videosWithInsights.length,
        withInsights: videosWithInsights.filter(v => v.insights).length
      });

      return videosWithInsights;
    } catch (error) {
      logger.error('Failed to batch import TikTok video data', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken) {
    return this.oauthHandler.refreshAccessToken(refreshToken);
  }
}

/**
 * TikTok OAuth handler
 */
class TikTokOAuthHandler extends OAuthHandler {
  constructor(config) {
    super({
      ...config,
      scopes: ['user.info.basic', 'video.list', 'video.insights']
    }, 'TikTok');
  }

  getAuthBaseUrl() {
    return 'https://www.tiktok.com/v2/auth/authorize/';
  }

  async requestAccessToken(code) {
    const params = new URLSearchParams({
      client_key: this.clientId,
      client_secret: this.clientSecret,
      code,
      grant_type: 'authorization_code',
      redirect_uri: this.redirectUri
    });

    const response = await this.makeRequest({
      method: 'POST',
      url: 'https://open-api.tiktok.com/oauth/access_token/',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: params.toString()
    });

    if (response.error && response.error.code !== 'ok') {
      throw new Error(`TikTok OAuth Error: ${response.error.message}`);
    }

    return {
      access_token: response.data.access_token,
      refresh_token: response.data.refresh_token,
      expires_in: response.data.expires_in,
      token_type: response.data.token_type,
      scope: response.data.scope
    };
  }

  async requestTokenRefresh(refreshToken) {
    const params = new URLSearchParams({
      client_key: this.clientId,
      client_secret: this.clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken
    });

    const response = await this.makeRequest({
      method: 'POST',
      url: 'https://open-api.tiktok.com/oauth/refresh_token/',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      data: params.toString()
    });

    if (response.error && response.error.code !== 'ok') {
      throw new Error(`TikTok Token Refresh Error: ${response.error.message}`);
    }

    return {
      access_token: response.data.access_token,
      refresh_token: response.data.refresh_token,
      expires_in: response.data.expires_in,
      token_type: response.data.token_type,
      scope: response.data.scope
    };
  }

  async requestTokenRevocation(token) {
    // TikTok doesn't have a standard revocation endpoint
    // Tokens will expire naturally or can be revoked through the developer dashboard
    logger.info('TikTok token revocation requested', { token: token.substring(0, 10) + '...' });
  }
}

module.exports = TikTokService;