/**
 * Third-party integrations module
 * Exports all integration services, handlers, and utilities
 */

// Base classes
const BaseIntegration = require('./shared/BaseIntegration');
const OAuthHandler = require('./shared/OAuthHandler');
const WebhookHandler = require('./shared/WebhookHandler');

// Integration services
const DocuSignService = require('./docusign/DocuSignService');
const HelloSignService = require('./hellosign/HelloSignService');
const CartaService = require('./carta/CartaService');
const StripeService = require('./stripe/StripeService');
const YouTubeService = require('./youtube/YouTubeService');
const TikTokService = require('./tiktok/TikTokService');

// Webhook handlers
const DocuSignWebhookHandler = require('./docusign/DocuSignWebhookHandler');
const HelloSignWebhookHandler = require('./hellosign/HelloSignWebhookHandler');
const CartaWebhookHandler = require('./carta/CartaWebhookHandler');
const StripeWebhookHandler = require('./stripe/StripeWebhookHandler');

// Schedulers
const YouTubeScheduler = require('./youtube/YouTubeScheduler');

// Integration manager
const IntegrationManager = require('./shared/IntegrationManager');

module.exports = {
  // Base classes
  BaseIntegration,
  OAuthHandler,
  WebhookHandler,

  // Services
  DocuSignService,
  HelloSignService,
  CartaService,
  StripeService,
  YouTubeService,
  TikTokService,

  // Webhook handlers
  DocuSignWebhookHandler,
  HelloSignWebhookHandler,
  CartaWebhookHandler,
  StripeWebhookHandler,

  // Schedulers
  YouTubeScheduler,

  // Manager
  IntegrationManager,

  // Service factory
  createService: (serviceName) => {
    const services = {
      docusign: DocuSignService,
      hellosign: HelloSignService,
      carta: CartaService,
      stripe: StripeService,
      youtube: YouTubeService,
      tiktok: TikTokService
    };

    const ServiceClass = services[serviceName.toLowerCase()];
    if (!ServiceClass) {
      throw new Error(`Unknown service: ${serviceName}`);
    }

    return new ServiceClass();
  },

  // Webhook handler factory
  createWebhookHandler: (handlerName) => {
    const handlers = {
      docusign: DocuSignWebhookHandler,
      hellosign: HelloSignWebhookHandler,
      carta: CartaWebhookHandler,
      stripe: StripeWebhookHandler
    };

    const HandlerClass = handlers[handlerName.toLowerCase()];
    if (!HandlerClass) {
      throw new Error(`Unknown webhook handler: ${handlerName}`);
    }

    return new HandlerClass();
  },

  // Available services
  AVAILABLE_SERVICES: [
    'docusign',
    'hellosign', 
    'carta',
    'stripe',
    'youtube',
    'tiktok'
  ],

  // Service categories
  SERVICE_CATEGORIES: {
    DOCUMENT_SIGNING: ['docusign', 'hellosign'],
    EQUITY_MANAGEMENT: ['carta'],
    PAYMENTS: ['stripe'],
    SOCIAL_MEDIA: ['youtube', 'tiktok']
  },

  // Integration status enum
  INTEGRATION_STATUS: {
    CONNECTED: 'connected',
    DISCONNECTED: 'disconnected',
    ERROR: 'error',
    PENDING: 'pending'
  }
};