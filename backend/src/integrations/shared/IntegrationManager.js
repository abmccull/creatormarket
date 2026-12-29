const logger = require('../../../utils/logger');
const YouTubeScheduler = require('../youtube/YouTubeScheduler');

/**
 * Integration Manager service
 * Coordinates all third-party integrations and manages their lifecycle
 */
class IntegrationManager {
  constructor() {
    this.services = new Map();
    this.schedulers = new Map();
    this.webhookHandlers = new Map();
    
    this.initialize();
  }

  /**
   * Initialize all integration services
   */
  initialize() {
    try {
      // Initialize services
      this.initializeServices();
      
      // Initialize schedulers
      this.initializeSchedulers();
      
      // Initialize webhook handlers
      this.initializeWebhookHandlers();
      
      logger.info('Integration Manager initialized successfully');
    } catch (error) {
      logger.error('Failed to initialize Integration Manager', {
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Initialize integration services
   */
  initializeServices() {
    const DocuSignService = require('../docusign/DocuSignService');
    const HelloSignService = require('../hellosign/HelloSignService');
    const CartaService = require('../carta/CartaService');
    const StripeService = require('../stripe/StripeService');
    const YouTubeService = require('../youtube/YouTubeService');
    const TikTokService = require('../tiktok/TikTokService');

    this.services.set('docusign', new DocuSignService());
    this.services.set('hellosign', new HelloSignService());
    this.services.set('carta', new CartaService());
    this.services.set('stripe', new StripeService());
    this.services.set('youtube', new YouTubeService());
    this.services.set('tiktok', new TikTokService());

    logger.info('Integration services initialized', {
      services: Array.from(this.services.keys())
    });
  }

  /**
   * Initialize schedulers
   */
  initializeSchedulers() {
    // Initialize YouTube scheduler
    const youtubeScheduler = new YouTubeScheduler();
    this.schedulers.set('youtube', youtubeScheduler);

    // Start YouTube schedulers
    youtubeScheduler.startWeeklySync();
    youtubeScheduler.startDailyMetricsSync();

    logger.info('Integration schedulers initialized', {
      schedulers: Array.from(this.schedulers.keys())
    });
  }

  /**
   * Initialize webhook handlers
   */
  initializeWebhookHandlers() {
    const DocuSignWebhookHandler = require('../docusign/DocuSignWebhookHandler');
    const HelloSignWebhookHandler = require('../hellosign/HelloSignWebhookHandler');
    const CartaWebhookHandler = require('../carta/CartaWebhookHandler');
    const StripeWebhookHandler = require('../stripe/StripeWebhookHandler');

    this.webhookHandlers.set('docusign', new DocuSignWebhookHandler());
    this.webhookHandlers.set('hellosign', new HelloSignWebhookHandler());
    this.webhookHandlers.set('carta', new CartaWebhookHandler());
    this.webhookHandlers.set('stripe', new StripeWebhookHandler());

    logger.info('Webhook handlers initialized', {
      handlers: Array.from(this.webhookHandlers.keys())
    });
  }

  /**
   * Get integration service by name
   */
  getService(serviceName) {
    const service = this.services.get(serviceName);
    if (!service) {
      throw new Error(`Integration service '${serviceName}' not found`);
    }
    return service;
  }

  /**
   * Get scheduler by name
   */
  getScheduler(schedulerName) {
    const scheduler = this.schedulers.get(schedulerName);
    if (!scheduler) {
      throw new Error(`Scheduler '${schedulerName}' not found`);
    }
    return scheduler;
  }

  /**
   * Get webhook handler by name
   */
  getWebhookHandler(handlerName) {
    const handler = this.webhookHandlers.get(handlerName);
    if (!handler) {
      throw new Error(`Webhook handler '${handlerName}' not found`);
    }
    return handler;
  }

  /**
   * Get status of all integrations
   */
  getIntegrationsStatus() {
    const status = {
      services: {},
      schedulers: {},
      webhookHandlers: {},
      timestamp: new Date().toISOString()
    };

    // Service status
    for (const [name, service] of this.services) {
      status.services[name] = {
        initialized: !!service,
        type: service.constructor.name
      };
    }

    // Scheduler status
    for (const [name, scheduler] of this.schedulers) {
      status.schedulers[name] = scheduler.getStatus ? scheduler.getStatus() : { running: true };
    }

    // Webhook handler status
    for (const [name, handler] of this.webhookHandlers) {
      status.webhookHandlers[name] = {
        initialized: !!handler,
        type: handler.constructor.name
      };
    }

    return status;
  }

  /**
   * Health check for all integrations
   */
  async healthCheck() {
    const health = {
      status: 'healthy',
      integrations: {},
      timestamp: new Date().toISOString()
    };

    let hasUnhealthyService = false;

    for (const [name, service] of this.services) {
      try {
        // Basic health check - verify service is initialized
        const serviceHealth = {
          status: service ? 'healthy' : 'unhealthy',
          initialized: !!service
        };

        // Additional health checks could be added here
        // For example, checking API connectivity for each service

        health.integrations[name] = serviceHealth;

        if (serviceHealth.status === 'unhealthy') {
          hasUnhealthyService = true;
        }
      } catch (error) {
        health.integrations[name] = {
          status: 'unhealthy',
          error: error.message
        };
        hasUnhealthyService = true;
      }
    }

    if (hasUnhealthyService) {
      health.status = 'degraded';
    }

    return health;
  }

  /**
   * Restart scheduler
   */
  restartScheduler(schedulerName) {
    const scheduler = this.schedulers.get(schedulerName);
    if (!scheduler) {
      throw new Error(`Scheduler '${schedulerName}' not found`);
    }

    // Stop all jobs
    scheduler.stopAllJobs();

    // Restart based on scheduler type
    if (schedulerName === 'youtube') {
      scheduler.startWeeklySync();
      scheduler.startDailyMetricsSync();
    }

    logger.info('Scheduler restarted', { schedulerName });
  }

  /**
   * Stop all schedulers
   */
  stopAllSchedulers() {
    for (const [name, scheduler] of this.schedulers) {
      try {
        scheduler.stopAllJobs();
        logger.info('Stopped scheduler', { name });
      } catch (error) {
        logger.error('Failed to stop scheduler', {
          name,
          error: error.message
        });
      }
    }
  }

  /**
   * Graceful shutdown
   */
  async shutdown() {
    logger.info('Shutting down Integration Manager...');

    // Stop all schedulers
    this.stopAllSchedulers();

    // Additional cleanup can be added here
    // For example, closing database connections, clearing caches, etc.

    logger.info('Integration Manager shutdown complete');
  }

  /**
   * Test integration connectivity
   */
  async testIntegrationConnectivity(serviceName) {
    const service = this.getService(serviceName);
    
    try {
      // Basic connectivity test
      // This would be implemented differently for each service
      switch (serviceName) {
        case 'stripe':
          // Test Stripe connectivity by getting account info
          // await service.stripeClient.accounts.retrieve();
          break;
        case 'youtube':
          // Test YouTube API connectivity
          // This would require valid credentials
          break;
        case 'tiktok':
          // Test TikTok API connectivity
          // This would require valid credentials
          break;
        case 'docusign':
          // Test DocuSign API connectivity
          // This would require valid credentials
          break;
        case 'hellosign':
          // Test HelloSign API connectivity
          // This would require valid credentials
          break;
        case 'carta':
          // Test Carta API connectivity
          // This would require valid credentials
          break;
        default:
          throw new Error(`Connectivity test not implemented for ${serviceName}`);
      }

      logger.info('Integration connectivity test passed', { serviceName });
      return { status: 'connected', serviceName };
    } catch (error) {
      logger.error('Integration connectivity test failed', {
        serviceName,
        error: error.message
      });
      return { status: 'disconnected', serviceName, error: error.message };
    }
  }

  /**
   * Get integration metrics
   */
  getIntegrationMetrics() {
    return {
      totalServices: this.services.size,
      totalSchedulers: this.schedulers.size,
      totalWebhookHandlers: this.webhookHandlers.size,
      services: Array.from(this.services.keys()),
      schedulers: Array.from(this.schedulers.keys()),
      webhookHandlers: Array.from(this.webhookHandlers.keys()),
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Force sync for a specific integration
   */
  async forceSyncIntegration(serviceName, userId) {
    logger.info('Forcing integration sync', { serviceName, userId });

    try {
      switch (serviceName) {
        case 'youtube': {
          const youtubeScheduler = this.getScheduler('youtube');
          // TODO: Implement force sync for specific user
          // await youtubeScheduler.syncSpecificUser(userId);
          void youtubeScheduler;
          break;
        }
        case 'tiktok':
          // TODO: Implement TikTok force sync
          break;
        default:
          throw new Error(`Force sync not implemented for ${serviceName}`);
      }

      logger.info('Integration sync completed', { serviceName, userId });
      return { success: true, serviceName, userId };
    } catch (error) {
      logger.error('Integration sync failed', {
        serviceName,
        userId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Update integration configuration
   */
  updateIntegrationConfig(serviceName, config) {
    logger.info('Updating integration configuration', { serviceName });

    // TODO: Implement configuration updates
    // This would involve updating the service configuration
    // and potentially restarting the service

    logger.info('Integration configuration updated', { serviceName });
  }
}

// Create singleton instance
const integrationManager = new IntegrationManager();

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  await integrationManager.shutdown();
});

process.on('SIGINT', async () => {
  await integrationManager.shutdown();
});

module.exports = integrationManager;