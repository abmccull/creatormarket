const axios = require('axios');
const logger = require('../../../utils/logger');

/**
 * Base class for all third-party integrations
 * Provides common functionality like rate limiting, error handling, and retry logic
 */
class BaseIntegration {
  constructor(config, serviceName) {
    this.config = config;
    this.serviceName = serviceName;
    this.rateLimitDelay = config.rateLimitDelay || 1000; // 1 second default
    this.maxRetries = config.maxRetries || 3;
    this.retryDelay = config.retryDelay || 2000; // 2 seconds default
    
    // Create axios instance with common config
    this.httpClient = axios.create({
      timeout: config.timeout || 30000, // 30 seconds default
      headers: {
        'User-Agent': `CreatorMarket/1.0 (${serviceName} Integration)`,
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    });

    // Add request interceptor for logging
    this.httpClient.interceptors.request.use(
      (config) => {
        logger.debug(`${this.serviceName} API Request`, {
          method: config.method?.toUpperCase(),
          url: config.url,
          headers: this.sanitizeHeaders(config.headers)
        });
        return config;
      },
      (error) => {
        logger.error(`${this.serviceName} Request Error`, error);
        return Promise.reject(error);
      }
    );

    // Add response interceptor for logging and error handling
    this.httpClient.interceptors.response.use(
      (response) => {
        logger.debug(`${this.serviceName} API Response`, {
          status: response.status,
          statusText: response.statusText,
          url: response.config.url
        });
        return response;
      },
      (error) => {
        this.logError(error);
        return Promise.reject(this.transformError(error));
      }
    );
  }

  /**
   * Make a rate-limited HTTP request with retry logic
   */
  async makeRequest(config, retryCount = 0) {
    try {
      // Apply rate limiting
      await this.rateLimit();
      
      const response = await this.httpClient(config);
      return response.data;
    } catch (error) {
      if (this.shouldRetry(error, retryCount)) {
        logger.warn(`${this.serviceName} request failed, retrying...`, {
          attempt: retryCount + 1,
          maxRetries: this.maxRetries,
          error: error.message
        });
        
        await this.delay(this.retryDelay * Math.pow(2, retryCount)); // Exponential backoff
        return this.makeRequest(config, retryCount + 1);
      }
      
      throw error;
    }
  }

  /**
   * Rate limiting mechanism
   */
  async rateLimit() {
    const now = Date.now();
    const timeSinceLastRequest = now - (this.lastRequestTime || 0);
    
    if (timeSinceLastRequest < this.rateLimitDelay) {
      const delay = this.rateLimitDelay - timeSinceLastRequest;
      await this.delay(delay);
    }
    
    this.lastRequestTime = Date.now();
  }

  /**
   * Determine if a request should be retried
   */
  shouldRetry(error, retryCount) {
    if (retryCount >= this.maxRetries) return false;
    
    // Retry on network errors
    if (error.code === 'ECONNRESET' || error.code === 'ETIMEDOUT') return true;
    
    // Retry on specific HTTP status codes
    if (error.response) {
      const status = error.response.status;
      return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
    }
    
    return false;
  }

  /**
   * Transform error to a consistent format
   */
  transformError(error) {
    const transformedError = new Error();
    transformedError.service = this.serviceName;
    transformedError.timestamp = new Date().toISOString();
    
    if (error.response) {
      // HTTP error response
      transformedError.message = `${this.serviceName} API Error: ${error.response.status} ${error.response.statusText}`;
      transformedError.status = error.response.status;
      transformedError.statusText = error.response.statusText;
      transformedError.data = error.response.data;
    } else if (error.request) {
      // Network error
      transformedError.message = `${this.serviceName} Network Error: ${error.message}`;
      transformedError.code = error.code;
    } else {
      // Other error
      transformedError.message = `${this.serviceName} Error: ${error.message}`;
    }
    
    transformedError.originalError = error;
    return transformedError;
  }

  /**
   * Log error details
   */
  logError(error) {
    logger.error(`${this.serviceName} API Error`, {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase(),
      data: error.response?.data
    });
  }

  /**
   * Sanitize headers for logging (remove sensitive data)
   */
  sanitizeHeaders(headers) {
    const sanitized = { ...headers };
    const sensitiveKeys = ['authorization', 'x-api-key', 'x-access-token', 'cookie'];
    
    sensitiveKeys.forEach(key => {
      if (sanitized[key]) {
        sanitized[key] = '[REDACTED]';
      }
    });
    
    return sanitized;
  }

  /**
   * Utility function for delays
   */
  async delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Validate webhook signature
   */
  validateWebhookSignature(payload, signature, secret) {
    const crypto = require('crypto');
    const computedSignature = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
    
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(computedSignature)
    );
  }

  /**
   * Generate OAuth state parameter
   */
  generateState() {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Format OAuth scopes
   */
  formatScopes(scopes) {
    return Array.isArray(scopes) ? scopes.join(' ') : scopes;
  }

  /**
   * Parse query parameters
   */
  parseQueryParams(queryString) {
    const params = new URLSearchParams(queryString);
    const result = {};
    for (const [key, value] of params) {
      result[key] = value;
    }
    return result;
  }
}

module.exports = BaseIntegration;