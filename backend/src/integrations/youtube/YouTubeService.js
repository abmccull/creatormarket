const { google } = require('googleapis');
const BaseIntegration = require('../shared/BaseIntegration');
const OAuthHandler = require('../shared/OAuthHandler');
const logger = require('../../../utils/logger');
const config = require('../../config/config');

/**
 * YouTube API integration service for creator analytics and channel management
 * Handles OAuth 2.0, channel statistics, video analytics, and audience data
 */
class YouTubeService extends BaseIntegration {
  constructor() {
    super(config.thirdParty.youtube, 'YouTube');
    
    this.youtube = google.youtube('v3');
    this.youtubeAnalytics = google.youtubeAnalytics('v2');
    
    this.oauthHandler = new YouTubeOAuthHandler(this.config);
    
    // Set up OAuth2 client
    this.oauth2Client = new google.auth.OAuth2(
      this.config.clientId,
      this.config.clientSecret,
      this.config.redirectUri
    );
  }

  /**
   * Initialize OAuth flow for channel connection
   */
  async initializeOAuth(userId, scopes = [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/yt-analytics.readonly',
    'https://www.googleapis.com/auth/youtubepartner'
  ]) {
    return this.oauthHandler.generateAuthUrl(userId, { 
      access_type: 'offline',
      prompt: 'consent',
      scope: scopes.join(' ')
    });
  }

  /**
   * Complete OAuth flow and store tokens
   */
  async completeOAuth(code, state, userId) {
    const tokenData = await this.oauthHandler.exchangeCodeForToken(code, state, userId);
    
    // Set credentials for API client
    this.oauth2Client.setCredentials({
      access_token: tokenData.accessToken,
      refresh_token: tokenData.refreshToken
    });

    // Get channel information
    const channelInfo = await this.getChannelInfo();
    
    return {
      tokenData,
      channelInfo
    };
  }

  /**
   * Set access token for authenticated requests
   */
  setAccessToken(tokenData) {
    this.oauth2Client.setCredentials({
      access_token: tokenData.accessToken,
      refresh_token: tokenData.refreshToken
    });
  }

  /**
   * Get channel information
   */
  async getChannelInfo(channelId = 'mine') {
    try {
      const response = await this.youtube.channels.list({
        auth: this.oauth2Client,
        part: ['snippet', 'statistics', 'brandingSettings'],
        id: channelId === 'mine' ? undefined : channelId,
        mine: channelId === 'mine'
      });

      if (!response.data.items || response.data.items.length === 0) {
        throw new Error('No channel found');
      }

      const channel = response.data.items[0];
      
      logger.info('Retrieved YouTube channel info', {
        channelId: channel.id,
        title: channel.snippet.title
      });

      return {
        channelId: channel.id,
        title: channel.snippet.title,
        description: channel.snippet.description,
        thumbnails: channel.snippet.thumbnails,
        customUrl: channel.snippet.customUrl,
        publishedAt: channel.snippet.publishedAt,
        statistics: {
          viewCount: parseInt(channel.statistics.viewCount) || 0,
          subscriberCount: parseInt(channel.statistics.subscriberCount) || 0,
          videoCount: parseInt(channel.statistics.videoCount) || 0
        },
        brandingSettings: channel.brandingSettings
      };
    } catch (error) {
      logger.error('Failed to get YouTube channel info', {
        error: error.message,
        channelId
      });
      throw error;
    }
  }

  /**
   * Get channel statistics with detailed metrics
   */
  async getChannelStatistics(channelId = 'mine') {
    try {
      const channelInfo = await this.getChannelInfo(channelId);
      
      // Get additional analytics data
      const analyticsData = await this.getChannelAnalytics(channelInfo.channelId, {
        startDate: this.getDateDaysAgo(30),
        endDate: this.getToday(),
        metrics: 'views,estimatedMinutesWatched,averageViewDuration,subscribersGained'
      });

      return {
        ...channelInfo,
        analytics: analyticsData
      };
    } catch (error) {
      logger.error('Failed to get YouTube channel statistics', {
        error: error.message,
        channelId
      });
      throw error;
    }
  }

  /**
   * Get channel analytics data
   */
  async getChannelAnalytics(channelId, options = {}) {
    try {
      const defaultOptions = {
        startDate: this.getDateDaysAgo(30),
        endDate: this.getToday(),
        metrics: 'views,estimatedMinutesWatched,averageViewDuration,subscribersGained,subscribersLost',
        dimensions: 'day'
      };

      const params = { ...defaultOptions, ...options };

      const response = await this.youtubeAnalytics.reports.query({
        auth: this.oauth2Client,
        ids: `channel==${channelId}`,
        startDate: params.startDate,
        endDate: params.endDate,
        metrics: params.metrics,
        dimensions: params.dimensions,
        sort: 'day'
      });

      return this.formatAnalyticsData(response.data, params.metrics.split(','));
    } catch (error) {
      logger.error('Failed to get YouTube channel analytics', {
        error: error.message,
        channelId
      });
      throw error;
    }
  }

  /**
   * Get video analytics for specific videos
   */
  async getVideoAnalytics(videoIds, options = {}) {
    try {
      const defaultOptions = {
        startDate: this.getDateDaysAgo(30),
        endDate: this.getToday(),
        metrics: 'views,likes,dislikes,comments,shares,estimatedMinutesWatched,averageViewDuration',
        dimensions: 'video'
      };

      const params = { ...defaultOptions, ...options };
      const videoIdsString = Array.isArray(videoIds) ? videoIds.join(',') : videoIds;

      const response = await this.youtubeAnalytics.reports.query({
        auth: this.oauth2Client,
        ids: `channel==MINE`,
        startDate: params.startDate,
        endDate: params.endDate,
        metrics: params.metrics,
        dimensions: params.dimensions,
        filters: `video==${videoIdsString}`
      });

      return this.formatAnalyticsData(response.data, params.metrics.split(','));
    } catch (error) {
      logger.error('Failed to get YouTube video analytics', {
        error: error.message,
        videoIds
      });
      throw error;
    }
  }

  /**
   * Get audience demographics
   */
  async getAudienceDemographics(channelId, options = {}) {
    try {
      const defaultOptions = {
        startDate: this.getDateDaysAgo(30),
        endDate: this.getToday()
      };

      const params = { ...defaultOptions, ...options };

      // Get age group demographics
      const ageGroupResponse = await this.youtubeAnalytics.reports.query({
        auth: this.oauth2Client,
        ids: `channel==${channelId}`,
        startDate: params.startDate,
        endDate: params.endDate,
        metrics: 'viewerPercentage',
        dimensions: 'ageGroup',
        sort: '-viewerPercentage'
      });

      // Get gender demographics
      const genderResponse = await this.youtubeAnalytics.reports.query({
        auth: this.oauth2Client,
        ids: `channel==${channelId}`,
        startDate: params.startDate,
        endDate: params.endDate,
        metrics: 'viewerPercentage',
        dimensions: 'gender',
        sort: '-viewerPercentage'
      });

      // Get geography demographics
      const geographyResponse = await this.youtubeAnalytics.reports.query({
        auth: this.oauth2Client,
        ids: `channel==${channelId}`,
        startDate: params.startDate,
        endDate: params.endDate,
        metrics: 'viewerPercentage',
        dimensions: 'country',
        sort: '-viewerPercentage',
        maxResults: 10
      });

      return {
        ageGroups: this.formatDemographicsData(ageGroupResponse.data),
        gender: this.formatDemographicsData(genderResponse.data),
        topCountries: this.formatDemographicsData(geographyResponse.data)
      };
    } catch (error) {
      logger.error('Failed to get YouTube audience demographics', {
        error: error.message,
        channelId
      });
      throw error;
    }
  }

  /**
   * Get recent videos from channel
   */
  async getRecentVideos(channelId = 'mine', maxResults = 10) {
    try {
      // First get the uploads playlist ID
      const channelResponse = await this.youtube.channels.list({
        auth: this.oauth2Client,
        part: ['contentDetails'],
        id: channelId === 'mine' ? undefined : channelId,
        mine: channelId === 'mine'
      });

      if (!channelResponse.data.items || channelResponse.data.items.length === 0) {
        throw new Error('Channel not found');
      }

      const uploadsPlaylistId = channelResponse.data.items[0].contentDetails.relatedPlaylists.uploads;

      // Get videos from uploads playlist
      const videosResponse = await this.youtube.playlistItems.list({
        auth: this.oauth2Client,
        part: ['snippet', 'contentDetails'],
        playlistId: uploadsPlaylistId,
        maxResults
      });

      const videoIds = videosResponse.data.items.map(item => item.contentDetails.videoId);

      // Get detailed video statistics
      const statsResponse = await this.youtube.videos.list({
        auth: this.oauth2Client,
        part: ['statistics', 'contentDetails'],
        id: videoIds.join(',')
      });

      // Combine video data with statistics
      const videos = videosResponse.data.items.map(video => {
        const stats = statsResponse.data.items.find(
          stat => stat.id === video.contentDetails.videoId
        );

        return {
          videoId: video.contentDetails.videoId,
          title: video.snippet.title,
          description: video.snippet.description,
          publishedAt: video.snippet.publishedAt,
          thumbnails: video.snippet.thumbnails,
          statistics: stats ? {
            viewCount: parseInt(stats.statistics.viewCount) || 0,
            likeCount: parseInt(stats.statistics.likeCount) || 0,
            commentCount: parseInt(stats.statistics.commentCount) || 0
          } : null,
          duration: stats ? stats.contentDetails.duration : null
        };
      });

      logger.info('Retrieved recent YouTube videos', {
        channelId,
        videoCount: videos.length
      });

      return videos;
    } catch (error) {
      logger.error('Failed to get recent YouTube videos', {
        error: error.message,
        channelId
      });
      throw error;
    }
  }

  /**
   * Get top performing videos
   */
  async getTopPerformingVideos(channelId, options = {}) {
    try {
      const defaultOptions = {
        startDate: this.getDateDaysAgo(30),
        endDate: this.getToday(),
        maxResults: 10,
        sortBy: 'views' // views, likes, comments, estimatedMinutesWatched
      };

      const params = { ...defaultOptions, ...options };

      const response = await this.youtubeAnalytics.reports.query({
        auth: this.oauth2Client,
        ids: `channel==${channelId}`,
        startDate: params.startDate,
        endDate: params.endDate,
        metrics: 'views,likes,comments,estimatedMinutesWatched,averageViewDuration',
        dimensions: 'video',
        sort: `-${params.sortBy}`,
        maxResults: params.maxResults
      });

      // Get video details for each top performing video
      const videoIds = response.data.rows.map(row => row[0]);
      const videoDetails = await this.getVideoDetails(videoIds);

      // Combine analytics with video details
      const topVideos = response.data.rows.map((row, index) => {
        const videoDetail = videoDetails.find(detail => detail.videoId === row[0]);
        return {
          ...videoDetail,
          analytics: {
            views: row[1],
            likes: row[2],
            comments: row[3],
            estimatedMinutesWatched: row[4],
            averageViewDuration: row[5]
          }
        };
      });

      return topVideos;
    } catch (error) {
      logger.error('Failed to get top performing YouTube videos', {
        error: error.message,
        channelId
      });
      throw error;
    }
  }

  /**
   * Get video details by IDs
   */
  async getVideoDetails(videoIds) {
    try {
      const videoIdsString = Array.isArray(videoIds) ? videoIds.join(',') : videoIds;

      const response = await this.youtube.videos.list({
        auth: this.oauth2Client,
        part: ['snippet', 'statistics', 'contentDetails'],
        id: videoIdsString
      });

      return response.data.items.map(video => ({
        videoId: video.id,
        title: video.snippet.title,
        description: video.snippet.description,
        publishedAt: video.snippet.publishedAt,
        thumbnails: video.snippet.thumbnails,
        duration: video.contentDetails.duration,
        statistics: {
          viewCount: parseInt(video.statistics.viewCount) || 0,
          likeCount: parseInt(video.statistics.likeCount) || 0,
          commentCount: parseInt(video.statistics.commentCount) || 0
        }
      }));
    } catch (error) {
      logger.error('Failed to get YouTube video details', {
        error: error.message,
        videoIds
      });
      throw error;
    }
  }

  /**
   * Search for videos
   */
  async searchVideos(query, options = {}) {
    try {
      const defaultOptions = {
        maxResults: 10,
        type: 'video',
        order: 'relevance' // relevance, date, rating, viewCount, title
      };

      const params = { ...defaultOptions, ...options };

      const response = await this.youtube.search.list({
        auth: this.oauth2Client,
        part: ['snippet'],
        q: query,
        type: params.type,
        order: params.order,
        maxResults: params.maxResults,
        channelId: params.channelId
      });

      return response.data.items.map(item => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        publishedAt: item.snippet.publishedAt,
        thumbnails: item.snippet.thumbnails,
        channelId: item.snippet.channelId,
        channelTitle: item.snippet.channelTitle
      }));
    } catch (error) {
      logger.error('Failed to search YouTube videos', {
        error: error.message,
        query
      });
      throw error;
    }
  }

  /**
   * Format analytics data from YouTube API response
   */
  formatAnalyticsData(data, metrics) {
    if (!data.rows || data.rows.length === 0) {
      return {};
    }

    const formatted = {};
    
    if (data.rows.length === 1 && !data.columnHeaders.some(col => col.name === 'day')) {
      // Single row data (totals)
      metrics.forEach((metric, index) => {
        formatted[metric] = data.rows[0][index];
      });
    } else {
      // Time series or dimensional data
      formatted.data = data.rows.map(row => {
        const item = {};
        data.columnHeaders.forEach((header, index) => {
          item[header.name] = row[index];
        });
        return item;
      });
    }

    return formatted;
  }

  /**
   * Format demographics data
   */
  formatDemographicsData(data) {
    if (!data.rows || data.rows.length === 0) {
      return [];
    }

    return data.rows.map(row => ({
      dimension: row[0],
      percentage: row[1]
    }));
  }

  /**
   * Utility methods for date formatting
   */
  getToday() {
    return new Date().toISOString().split('T')[0];
  }

  getDateDaysAgo(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken) {
    try {
      this.oauth2Client.setCredentials({ refresh_token: refreshToken });
      const { credentials } = await this.oauth2Client.refreshAccessToken();
      
      return {
        accessToken: credentials.access_token,
        refreshToken: credentials.refresh_token || refreshToken,
        expiresAt: new Date(credentials.expiry_date)
      };
    } catch (error) {
      logger.error('Failed to refresh YouTube access token', {
        error: error.message
      });
      throw error;
    }
  }
}

/**
 * YouTube OAuth handler
 */
class YouTubeOAuthHandler extends OAuthHandler {
  constructor(config) {
    super({
      ...config,
      scopes: [
        'https://www.googleapis.com/auth/youtube.readonly',
        'https://www.googleapis.com/auth/yt-analytics.readonly'
      ]
    }, 'YouTube');
  }

  getAuthBaseUrl() {
    return 'https://accounts.google.com/o/oauth2/v2/auth';
  }

  async requestAccessToken(code) {
    const oauth2Client = new google.auth.OAuth2(
      this.clientId,
      this.clientSecret,
      this.redirectUri
    );

    const { tokens } = await oauth2Client.getToken(code);
    return tokens;
  }

  async requestTokenRefresh(refreshToken) {
    const oauth2Client = new google.auth.OAuth2(
      this.clientId,
      this.clientSecret,
      this.redirectUri
    );

    oauth2Client.setCredentials({ refresh_token: refreshToken });
    const { credentials } = await oauth2Client.refreshAccessToken();
    return credentials;
  }

  async requestTokenRevocation(token) {
    await google.auth.OAuth2.prototype.revokeToken(token);
  }
}

module.exports = YouTubeService;