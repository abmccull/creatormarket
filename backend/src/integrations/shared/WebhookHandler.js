const crypto = require('crypto');
const logger = require('../../../utils/logger');

/**
 * Base webhook handler for third-party integrations
 * Provides common webhook validation, processing, and error handling
 */
class WebhookHandler {
  constructor(serviceName, secret) {
    this.serviceName = serviceName;
    this.secret = secret;
    this.processors = new Map();
  }

  /**
   * Register a webhook event processor
   */
  registerProcessor(eventType, processor) {
    this.processors.set(eventType, processor);
    logger.debug(`Registered webhook processor for ${this.serviceName}`, { eventType });
  }

  /**
   * Process incoming webhook
   */
  async processWebhook(req, res) {
    try {
      // Extract payload and signature from request
      const payload = this.extractPayload(req);
      const signature = this.extractSignature(req);

      // Validate webhook signature
      if (!this.validateSignature(payload, signature)) {
        logger.warn(`Invalid webhook signature for ${this.serviceName}`, {
          ip: req.ip,
          userAgent: req.get('User-Agent')
        });
        return res.status(401).json({ error: 'Invalid signature' });
      }

      // Parse webhook data
      const webhookData = this.parseWebhookData(payload);
      const eventType = this.extractEventType(webhookData);

      logger.info(`Processing ${this.serviceName} webhook`, {
        eventType,
        webhookId: webhookData.id || 'unknown'
      });

      // Find and execute processor
      const processor = this.processors.get(eventType);
      if (!processor) {
        logger.warn(`No processor found for ${this.serviceName} event`, { eventType });
        return res.status(200).json({ message: 'Event type not handled' });
      }

      // Process the webhook
      const result = await processor(webhookData, req);

      logger.info(`Successfully processed ${this.serviceName} webhook`, {
        eventType,
        webhookId: webhookData.id || 'unknown'
      });

      return res.status(200).json({ 
        message: 'Webhook processed successfully',
        result 
      });

    } catch (error) {
      logger.error(`Error processing ${this.serviceName} webhook`, {
        error: error.message,
        stack: error.stack,
        ip: req.ip
      });

      return res.status(500).json({ 
        error: 'Internal server error processing webhook' 
      });
    }
  }

  /**
   * Extract payload from request (override in subclasses if needed)
   */
  extractPayload(req) {
    return req.body;
  }

  /**
   * Extract signature from request (override in subclasses)
   */
  extractSignature(req) {
    throw new Error('extractSignature must be implemented by subclass');
  }

  /**
   * Extract event type from webhook data (override in subclasses)
   */
  extractEventType(webhookData) {
    throw new Error('extractEventType must be implemented by subclass');
  }

  /**
   * Parse webhook data (override in subclasses if needed)
   */
  parseWebhookData(payload) {
    return typeof payload === 'string' ? JSON.parse(payload) : payload;
  }

  /**
   * Validate webhook signature (override in subclasses if needed)
   */
  validateSignature(payload, signature) {
    if (!this.secret || !signature) {
      return false;
    }

    const payloadString = typeof payload === 'string' ? payload : JSON.stringify(payload);
    const computedSignature = crypto
      .createHmac('sha256', this.secret)
      .update(payloadString)
      .digest('hex');

    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(computedSignature)
    );
  }

  /**
   * Create middleware for Express.js routes
   */
  middleware() {
    return (req, res, next) => {
      this.processWebhook(req, res).catch(next);
    };
  }

  /**
   * Add idempotency handling
   */
  async withIdempotency(webhookId, processor) {
    // Check if webhook was already processed
    const cacheKey = `webhook:${this.serviceName}:${webhookId}`;
    
    // In a real implementation, you'd check Redis or database
    // For now, we'll just proceed with processing
    
    return await processor();
  }

  /**
   * Retry failed webhook processing
   */
  async retryProcessing(webhookData, maxRetries = 3, delay = 1000) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const eventType = this.extractEventType(webhookData);
        const processor = this.processors.get(eventType);
        
        if (!processor) {
          throw new Error(`No processor found for event type: ${eventType}`);
        }

        return await processor(webhookData);
      } catch (error) {
        logger.warn(`Webhook processing attempt ${attempt} failed`, {
          service: this.serviceName,
          error: error.message,
          webhookId: webhookData.id || 'unknown'
        });

        if (attempt === maxRetries) {
          throw error;
        }

        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, delay * attempt));
      }
    }
  }
}

module.exports = WebhookHandler;