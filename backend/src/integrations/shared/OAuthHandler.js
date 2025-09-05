const crypto = require('crypto');
const logger = require('../../../utils/logger');

/**
 * Base OAuth 2.0 handler for third-party integrations
 * Provides common OAuth flow functionality
 */
class OAuthHandler {
  constructor(config, serviceName) {
    this.config = config;
    this.serviceName = serviceName;
    this.clientId = config.clientId;
    this.clientSecret = config.clientSecret;
    this.redirectUri = config.redirectUri;
    this.scopes = config.scopes || [];
    this.stateStore = new Map(); // In production, use Redis or database
  }

  /**
   * Generate authorization URL for OAuth flow
   */
  generateAuthUrl(userId, additionalParams = {}) {
    const state = this.generateState(userId);
    
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      scope: this.formatScopes(this.scopes),
      state,
      response_type: 'code',
      ...additionalParams
    });

    const authUrl = `${this.getAuthBaseUrl()}?${params.toString()}`;
    
    logger.info(`Generated OAuth authorization URL for ${this.serviceName}`, {
      userId,
      state,
      scopes: this.scopes
    });

    return { authUrl, state };
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(code, state, userId) {
    try {
      // Validate state parameter
      if (!this.validateState(state, userId)) {
        throw new Error('Invalid state parameter');
      }

      const tokenData = await this.requestAccessToken(code);
      
      logger.info(`Successfully exchanged code for token in ${this.serviceName}`, {
        userId,
        hasRefreshToken: !!tokenData.refresh_token
      });

      return this.formatTokenResponse(tokenData);
    } catch (error) {
      logger.error(`Failed to exchange code for token in ${this.serviceName}`, {
        userId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken, userId) {
    try {
      const tokenData = await this.requestTokenRefresh(refreshToken);
      
      logger.info(`Successfully refreshed token for ${this.serviceName}`, { userId });
      
      return this.formatTokenResponse(tokenData);
    } catch (error) {
      logger.error(`Failed to refresh token for ${this.serviceName}`, {
        userId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Revoke access token
   */
  async revokeToken(token, userId) {
    try {
      await this.requestTokenRevocation(token);
      
      logger.info(`Successfully revoked token for ${this.serviceName}`, { userId });
    } catch (error) {
      logger.error(`Failed to revoke token for ${this.serviceName}`, {
        userId,
        error: error.message
      });
      throw error;
    }
  }

  /**
   * Generate state parameter with user context
   */
  generateState(userId) {
    const state = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + (10 * 60 * 1000); // 10 minutes
    
    this.stateStore.set(state, { userId, expiresAt });
    
    // Clean up expired states
    this.cleanupExpiredStates();
    
    return state;
  }

  /**
   * Validate state parameter
   */
  validateState(state, userId) {
    const stateData = this.stateStore.get(state);
    
    if (!stateData) {
      return false;
    }

    if (stateData.expiresAt < Date.now()) {
      this.stateStore.delete(state);
      return false;
    }

    if (stateData.userId !== userId) {
      return false;
    }

    // Remove used state
    this.stateStore.delete(state);
    return true;
  }

  /**
   * Clean up expired state entries
   */
  cleanupExpiredStates() {
    const now = Date.now();
    for (const [state, data] of this.stateStore.entries()) {
      if (data.expiresAt < now) {
        this.stateStore.delete(state);
      }
    }
  }

  /**
   * Format scopes for the OAuth provider
   */
  formatScopes(scopes) {
    return Array.isArray(scopes) ? scopes.join(' ') : scopes;
  }

  /**
   * Get authorization base URL (override in subclasses)
   */
  getAuthBaseUrl() {
    throw new Error('getAuthBaseUrl must be implemented by subclass');
  }

  /**
   * Request access token from OAuth provider (override in subclasses)
   */
  async requestAccessToken(code) {
    throw new Error('requestAccessToken must be implemented by subclass');
  }

  /**
   * Request token refresh from OAuth provider (override in subclasses)
   */
  async requestTokenRefresh(refreshToken) {
    throw new Error('requestTokenRefresh must be implemented by subclass');
  }

  /**
   * Request token revocation from OAuth provider (override in subclasses)
   */
  async requestTokenRevocation(token) {
    throw new Error('requestTokenRevocation must be implemented by subclass');
  }

  /**
   * Format token response (override in subclasses if needed)
   */
  formatTokenResponse(tokenData) {
    return {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresIn: tokenData.expires_in,
      tokenType: tokenData.token_type || 'Bearer',
      scope: tokenData.scope,
      expiresAt: tokenData.expires_in ? 
        new Date(Date.now() + (tokenData.expires_in * 1000)) : null
    };
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(tokenData) {
    if (!tokenData.expiresAt) {
      return false; // No expiration time available
    }
    
    // Add 5 minute buffer before actual expiration
    const bufferTime = 5 * 60 * 1000;
    return new Date(tokenData.expiresAt).getTime() - bufferTime < Date.now();
  }

  /**
   * Get valid access token (refresh if needed)
   */
  async getValidAccessToken(tokenData, userId) {
    if (!this.isTokenExpired(tokenData)) {
      return tokenData.accessToken;
    }

    if (!tokenData.refreshToken) {
      throw new Error('Token expired and no refresh token available');
    }

    const refreshedToken = await this.refreshAccessToken(tokenData.refreshToken, userId);
    return refreshedToken.accessToken;
  }
}

module.exports = OAuthHandler;