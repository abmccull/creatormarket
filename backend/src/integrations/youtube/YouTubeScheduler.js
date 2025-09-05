const cron = require('node-cron');
const YouTubeService = require('./YouTubeService');
const logger = require('../../../utils/logger');

/**
 * YouTube data synchronization scheduler
 * Handles weekly data sync for connected YouTube channels
 */
class YouTubeScheduler {
  constructor() {
    this.youtubeService = new YouTubeService();
    this.jobs = new Map();
  }

  /**
   * Start the weekly data sync scheduler
   */
  startWeeklySync() {
    // Run every Sunday at 2 AM
    const job = cron.schedule('0 2 * * 0', async () => {
      await this.performWeeklySync();
    }, {
      scheduled: false,
      timezone: 'UTC'
    });

    this.jobs.set('weekly-sync', job);
    job.start();

    logger.info('YouTube weekly sync scheduler started');
  }

  /**
   * Start the daily metrics update scheduler
   */
  startDailyMetricsSync() {
    // Run every day at 6 AM
    const job = cron.schedule('0 6 * * *', async () => {
      await this.performDailyMetricsSync();
    }, {
      scheduled: false,
      timezone: 'UTC'
    });

    this.jobs.set('daily-metrics', job);
    job.start();

    logger.info('YouTube daily metrics sync scheduler started');
  }

  /**
   * Perform weekly comprehensive data sync
   */
  async performWeeklySync() {
    logger.info('Starting YouTube weekly data sync');

    try {
      const connectedChannels = await this.getConnectedChannels();
      
      for (const channel of connectedChannels) {
        try {
          await this.syncChannelData(channel, 'weekly');
        } catch (error) {
          logger.error('Failed to sync channel data', {
            channelId: channel.channelId,
            userId: channel.userId,
            error: error.message
          });
        }
      }

      logger.info('Completed YouTube weekly data sync', {
        channelsProcessed: connectedChannels.length
      });
    } catch (error) {
      logger.error('Failed to perform YouTube weekly sync', {
        error: error.message
      });
    }
  }

  /**
   * Perform daily metrics update
   */
  async performDailyMetricsSync() {
    logger.info('Starting YouTube daily metrics sync');

    try {
      const activeChannels = await this.getActiveChannels();
      
      for (const channel of activeChannels) {
        try {
          await this.syncChannelData(channel, 'daily');
        } catch (error) {
          logger.error('Failed to sync daily metrics', {
            channelId: channel.channelId,
            userId: channel.userId,
            error: error.message
          });
        }
      }

      logger.info('Completed YouTube daily metrics sync', {
        channelsProcessed: activeChannels.length
      });
    } catch (error) {
      logger.error('Failed to perform YouTube daily metrics sync', {
        error: error.message
      });
    }
  }

  /**
   * Sync data for a specific channel
   */
  async syncChannelData(channel, syncType = 'daily') {
    logger.info('Syncing YouTube channel data', {
      channelId: channel.channelId,
      userId: channel.userId,
      syncType
    });

    try {
      // Set access token for API calls
      this.youtubeService.setAccessToken(channel.tokenData);

      let syncData = {};

      if (syncType === 'weekly') {
        // Comprehensive weekly sync
        syncData = await this.performWeeklyChannelSync(channel);
      } else {
        // Daily metrics sync
        syncData = await this.performDailyChannelSync(channel);
      }

      // Store synced data
      await this.storeSyncedData(channel.userId, channel.channelId, syncData, syncType);

      logger.info('Successfully synced YouTube channel data', {
        channelId: channel.channelId,
        userId: channel.userId,
        syncType
      });

    } catch (error) {
      // Handle token refresh if needed
      if (error.message.includes('invalid_grant') || error.message.includes('unauthorized')) {
        await this.handleTokenRefresh(channel);
      } else {
        throw error;
      }
    }
  }

  /**
   * Perform comprehensive weekly channel sync
   */
  async performWeeklyChannelSync(channel) {
    const syncData = {};

    // Get channel statistics
    syncData.channelStatistics = await this.youtubeService.getChannelStatistics(channel.channelId);

    // Get analytics for the past 7 days
    syncData.weeklyAnalytics = await this.youtubeService.getChannelAnalytics(channel.channelId, {
      startDate: this.getDateDaysAgo(7),
      endDate: this.getToday(),
      metrics: 'views,estimatedMinutesWatched,averageViewDuration,subscribersGained,subscribersLost'
    });

    // Get audience demographics
    syncData.demographics = await this.youtubeService.getAudienceDemographics(channel.channelId, {
      startDate: this.getDateDaysAgo(30),
      endDate: this.getToday()
    });

    // Get recent videos (last 10)
    syncData.recentVideos = await this.youtubeService.getRecentVideos(channel.channelId, 10);

    // Get top performing videos
    syncData.topVideos = await this.youtubeService.getTopPerformingVideos(channel.channelId, {
      startDate: this.getDateDaysAgo(30),
      endDate: this.getToday(),
      maxResults: 5
    });

    return syncData;
  }

  /**
   * Perform daily channel metrics sync
   */
  async performDailyChannelSync(channel) {
    const syncData = {};

    // Get basic channel statistics
    syncData.channelStatistics = await this.youtubeService.getChannelInfo(channel.channelId);

    // Get yesterday's analytics
    syncData.dailyAnalytics = await this.youtubeService.getChannelAnalytics(channel.channelId, {
      startDate: this.getDateDaysAgo(1),
      endDate: this.getDateDaysAgo(1),
      metrics: 'views,estimatedMinutesWatched,subscribersGained,subscribersLost'
    });

    // Check for new videos
    const recentVideos = await this.youtubeService.getRecentVideos(channel.channelId, 5);
    syncData.newVideos = await this.filterNewVideos(channel.userId, recentVideos);

    return syncData;
  }

  /**
   * Handle token refresh for expired access tokens
   */
  async handleTokenRefresh(channel) {
    try {
      logger.info('Refreshing YouTube access token', {
        channelId: channel.channelId,
        userId: channel.userId
      });

      const newTokenData = await this.youtubeService.refreshAccessToken(channel.tokenData.refreshToken);
      
      // Update stored token data
      await this.updateChannelTokens(channel.userId, channel.channelId, newTokenData);

      // Retry sync with new token
      this.youtubeService.setAccessToken(newTokenData);
      
      logger.info('Successfully refreshed YouTube access token', {
        channelId: channel.channelId,
        userId: channel.userId
      });

    } catch (error) {
      logger.error('Failed to refresh YouTube access token', {
        channelId: channel.channelId,
        userId: channel.userId,
        error: error.message
      });

      // Mark channel as disconnected if refresh fails
      await this.markChannelDisconnected(channel.userId, channel.channelId, error.message);
    }
  }

  /**
   * Filter new videos that haven't been processed yet
   */
  async filterNewVideos(userId, videos) {
    // TODO: Implement logic to check which videos are new
    // This would query the database to see which videos have already been processed
    
    const existingVideoIds = await this.getExistingVideoIds(userId);
    
    return videos.filter(video => !existingVideoIds.includes(video.videoId));
  }

  /**
   * Get connected YouTube channels from database
   */
  async getConnectedChannels() {
    // TODO: Implement database query to get all connected YouTube channels
    // This should return channels with valid access tokens
    
    logger.debug('Getting connected YouTube channels');
    
    // Placeholder implementation
    return [];
    
    // Real implementation would be:
    // return await db.query(`
    //   SELECT user_id, channel_id, access_token, refresh_token, expires_at
    //   FROM youtube_channels 
    //   WHERE status = 'connected' AND expires_at > NOW()
    // `);
  }

  /**
   * Get active YouTube channels (recently used)
   */
  async getActiveChannels() {
    // TODO: Implement database query to get recently active channels
    // This could filter by last sync date or recent activity
    
    logger.debug('Getting active YouTube channels');
    
    // Placeholder implementation
    return [];
  }

  /**
   * Store synced data in database
   */
  async storeSyncedData(userId, channelId, syncData, syncType) {
    logger.info('Storing YouTube sync data', {
      userId,
      channelId,
      syncType,
      dataKeys: Object.keys(syncData)
    });

    // TODO: Implement database storage logic
    // This would store the synced data in appropriate tables
    
    // Example structure:
    // - Channel statistics in youtube_channel_stats table
    // - Analytics data in youtube_analytics table
    // - Video data in youtube_videos table
    // - Demographics in youtube_demographics table
  }

  /**
   * Update channel tokens in database
   */
  async updateChannelTokens(userId, channelId, tokenData) {
    logger.info('Updating YouTube channel tokens', {
      userId,
      channelId
    });

    // TODO: Implement database update
    // await db.query(`
    //   UPDATE youtube_channels 
    //   SET access_token = ?, refresh_token = ?, expires_at = ?
    //   WHERE user_id = ? AND channel_id = ?
    // `, [tokenData.accessToken, tokenData.refreshToken, tokenData.expiresAt, userId, channelId]);
  }

  /**
   * Mark channel as disconnected
   */
  async markChannelDisconnected(userId, channelId, reason) {
    logger.warn('Marking YouTube channel as disconnected', {
      userId,
      channelId,
      reason
    });

    // TODO: Implement database update
    // await db.query(`
    //   UPDATE youtube_channels 
    //   SET status = 'disconnected', disconnect_reason = ?, disconnected_at = NOW()
    //   WHERE user_id = ? AND channel_id = ?
    // `, [reason, userId, channelId]);
  }

  /**
   * Get existing video IDs for a user
   */
  async getExistingVideoIds(userId) {
    // TODO: Implement database query
    // return await db.query(`
    //   SELECT video_id FROM youtube_videos WHERE user_id = ?
    // `, [userId]);
    
    return [];
  }

  /**
   * Utility date methods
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
   * Stop a specific scheduler job
   */
  stopJob(jobName) {
    const job = this.jobs.get(jobName);
    if (job) {
      job.stop();
      this.jobs.delete(jobName);
      logger.info(`Stopped YouTube scheduler job: ${jobName}`);
    }
  }

  /**
   * Stop all scheduler jobs
   */
  stopAllJobs() {
    for (const [jobName, job] of this.jobs) {
      job.stop();
      logger.info(`Stopped YouTube scheduler job: ${jobName}`);
    }
    this.jobs.clear();
    logger.info('Stopped all YouTube scheduler jobs');
  }

  /**
   * Get scheduler status
   */
  getStatus() {
    const jobs = {};
    for (const [jobName, job] of this.jobs) {
      jobs[jobName] = {
        running: job.running || false,
        scheduled: job.scheduled || false
      };
    }
    return jobs;
  }
}

module.exports = YouTubeScheduler;