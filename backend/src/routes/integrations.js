const express = require('express');
const router = express.Router();

// Import integration services
const DocuSignService = require('../integrations/docusign/DocuSignService');
const DocuSignWebhookHandler = require('../integrations/docusign/DocuSignWebhookHandler');
const HelloSignService = require('../integrations/hellosign/HelloSignService');
const HelloSignWebhookHandler = require('../integrations/hellosign/HelloSignWebhookHandler');
const CartaService = require('../integrations/carta/CartaService');
const CartaWebhookHandler = require('../integrations/carta/CartaWebhookHandler');
const StripeService = require('../integrations/stripe/StripeService');
const StripeWebhookHandler = require('../integrations/stripe/StripeWebhookHandler');
const YouTubeService = require('../integrations/youtube/YouTubeService');
const TikTokService = require('../integrations/tiktok/TikTokService');

// Import middleware
const { authenticateToken: auth } = require('../middleware/auth');
const { body, param, validationResult } = require('express-validator');
const logger = require('../../utils/logger');

// Initialize webhook handlers
const docuSignWebhookHandler = new DocuSignWebhookHandler();
const helloSignWebhookHandler = new HelloSignWebhookHandler();
const cartaWebhookHandler = new CartaWebhookHandler();
const stripeWebhookHandler = new StripeWebhookHandler();

// ===== DOCUSIGN ROUTES =====

/**
 * Initialize DocuSign OAuth
 */
router.post('/docusign/oauth/init', auth, async (req, res) => {
  try {
    const docuSignService = new DocuSignService();
    const { authUrl, state } = await docuSignService.initializeOAuth(req.user.id);
    
    res.json({ authUrl, state });
  } catch (error) {
    logger.error('DocuSign OAuth init failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to initialize DocuSign OAuth' });
  }
});

/**
 * DocuSign OAuth callback
 */
router.get('/docusign/callback', async (req, res) => {
  try {
    const { code, state } = req.query;
    
    // TODO: Get userId from state or session
    const userId = 'extracted-from-state'; // Implement state decoding
    
    const docuSignService = new DocuSignService();
    const result = await docuSignService.completeOAuth(code, state, userId);
    
    // TODO: Store token data in database
    
    res.redirect('/dashboard?docusign=connected');
  } catch (error) {
    logger.error('DocuSign OAuth callback failed', { error: error.message });
    res.redirect('/dashboard?docusign=error');
  }
});

/**
 * Create SAFE agreement template
 */
router.post('/docusign/templates/safe', 
  auth,
  [
    body('name').notEmpty().withMessage('Template name is required'),
    body('documentBase64').notEmpty().withMessage('Document content is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const docuSignService = new DocuSignService();
      const template = await docuSignService.createSAFETemplate(req.body);
      
      res.json(template);
    } catch (error) {
      logger.error('DocuSign template creation failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create SAFE template' });
    }
  }
);

/**
 * Create SAFE agreement envelope
 */
router.post('/docusign/envelopes/safe',
  auth,
  [
    body('templateId').notEmpty().withMessage('Template ID is required'),
    body('creator').isObject().withMessage('Creator information is required'),
    body('brand').isObject().withMessage('Brand information is required'),
    body('terms').isObject().withMessage('Agreement terms are required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const docuSignService = new DocuSignService();
      const envelope = await docuSignService.createSAFEEnvelope(req.body);
      
      res.json(envelope);
    } catch (error) {
      logger.error('DocuSign envelope creation failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create SAFE envelope' });
    }
  }
);

/**
 * DocuSign webhook endpoint
 */
router.post('/docusign/webhook', 
  express.raw({ type: 'application/json' }),
  docuSignWebhookHandler.middleware()
);

// ===== HELLOSIGN ROUTES =====

/**
 * Create HelloSign signature request
 */
router.post('/hellosign/signature-request',
  auth,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('signers').isArray().withMessage('Signers array is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const helloSignService = new HelloSignService();
      const signatureRequest = await helloSignService.createSignatureRequestFromTemplate(req.body);
      
      res.json(signatureRequest);
    } catch (error) {
      logger.error('HelloSign signature request failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create signature request' });
    }
  }
);

/**
 * Get HelloSign signature request status
 */
router.get('/hellosign/signature-request/:id/status',
  auth,
  [param('id').notEmpty().withMessage('Signature request ID is required')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const helloSignService = new HelloSignService();
      const status = await helloSignService.getSignatureRequestStatus(req.params.id);
      
      res.json(status);
    } catch (error) {
      logger.error('HelloSign status check failed', { error: error.message, signatureRequestId: req.params.id });
      res.status(500).json({ error: 'Failed to get signature request status' });
    }
  }
);

/**
 * HelloSign webhook endpoint
 */
router.post('/hellosign/webhook',
  express.raw({ type: 'application/json' }),
  helloSignWebhookHandler.middleware()
);

// ===== CARTA ROUTES =====

/**
 * Create SAFE agreement in Carta
 */
router.post('/carta/safe-agreements',
  auth,
  [
    body('companyId').notEmpty().withMessage('Company ID is required'),
    body('stakeholderId').notEmpty().withMessage('Stakeholder ID is required'),
    body('investmentAmount').isNumeric().withMessage('Investment amount must be numeric')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const cartaService = new CartaService();
      const safeAgreement = await cartaService.createSAFEAgreement(req.body);
      
      res.json(safeAgreement);
    } catch (error) {
      logger.error('Carta SAFE agreement creation failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create SAFE agreement in Carta' });
    }
  }
);

/**
 * Create stakeholder in Carta
 */
router.post('/carta/stakeholders',
  auth,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('name').notEmpty().withMessage('Name is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const cartaService = new CartaService();
      const stakeholder = await cartaService.createStakeholder(req.body);
      
      res.json(stakeholder);
    } catch (error) {
      logger.error('Carta stakeholder creation failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create stakeholder in Carta' });
    }
  }
);

/**
 * Get cap table summary
 */
router.get('/carta/companies/:companyId/cap-table',
  auth,
  [param('companyId').notEmpty().withMessage('Company ID is required')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const cartaService = new CartaService();
      const capTable = await cartaService.getCapTableSummary(req.params.companyId);
      
      res.json(capTable);
    } catch (error) {
      logger.error('Carta cap table retrieval failed', { error: error.message, companyId: req.params.companyId });
      res.status(500).json({ error: 'Failed to get cap table summary' });
    }
  }
);

/**
 * Carta webhook endpoint
 */
router.post('/carta/webhook',
  express.raw({ type: 'application/json' }),
  cartaWebhookHandler.middleware()
);

// ===== STRIPE ROUTES =====

/**
 * Create customer
 */
router.post('/stripe/customers',
  auth,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('name').notEmpty().withMessage('Name is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const stripeService = new StripeService();
      const customer = await stripeService.createCustomer({
        ...req.body,
        userId: req.user.id
      });
      
      res.json(customer);
    } catch (error) {
      logger.error('Stripe customer creation failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create Stripe customer' });
    }
  }
);

/**
 * Create subscription
 */
router.post('/stripe/subscriptions',
  auth,
  [
    body('customerId').notEmpty().withMessage('Customer ID is required'),
    body('priceId').notEmpty().withMessage('Price ID is required'),
    body('planType').isIn(['pro', 'enterprise']).withMessage('Plan type must be pro or enterprise')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const stripeService = new StripeService();
      const subscription = await stripeService.createSubscription({
        ...req.body,
        userId: req.user.id
      });
      
      res.json(subscription);
    } catch (error) {
      logger.error('Stripe subscription creation failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create subscription' });
    }
  }
);

/**
 * Create setup intent for payment method
 */
router.post('/stripe/setup-intent',
  auth,
  [body('customerId').notEmpty().withMessage('Customer ID is required')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const stripeService = new StripeService();
      const setupIntent = await stripeService.createSetupIntent(req.body.customerId, {
        userId: req.user.id
      });
      
      res.json(setupIntent);
    } catch (error) {
      logger.error('Stripe setup intent creation failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to create setup intent' });
    }
  }
);

/**
 * Get publishable key
 */
router.get('/stripe/publishable-key', (req, res) => {
  const stripeService = new StripeService();
  res.json({ publishableKey: stripeService.getPublishableKey() });
});

/**
 * Stripe webhook endpoint
 */
router.post('/stripe/webhook',
  express.raw({ type: 'application/json' }),
  stripeWebhookHandler.middleware()
);

// ===== YOUTUBE ROUTES =====

/**
 * Initialize YouTube OAuth
 */
router.post('/youtube/oauth/init', auth, async (req, res) => {
  try {
    const youtubeService = new YouTubeService();
    const { authUrl, state } = await youtubeService.initializeOAuth(req.user.id);
    
    res.json({ authUrl, state });
  } catch (error) {
    logger.error('YouTube OAuth init failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to initialize YouTube OAuth' });
  }
});

/**
 * YouTube OAuth callback
 */
router.get('/youtube/callback', async (req, res) => {
  try {
    const { code, state } = req.query;
    
    // TODO: Get userId from state
    const userId = 'extracted-from-state';
    
    const youtubeService = new YouTubeService();
    const result = await youtubeService.completeOAuth(code, state, userId);
    
    // TODO: Store token and channel data in database
    
    res.redirect('/dashboard?youtube=connected');
  } catch (error) {
    logger.error('YouTube OAuth callback failed', { error: error.message });
    res.redirect('/dashboard?youtube=error');
  }
});

/**
 * Get channel statistics
 */
router.get('/youtube/channel/statistics', auth, async (req, res) => {
  try {
    // TODO: Get stored access token for user
    const youtubeService = new YouTubeService();
    // youtubeService.setAccessToken(userTokenData);
    
    const statistics = await youtubeService.getChannelStatistics();
    
    res.json(statistics);
  } catch (error) {
    logger.error('YouTube channel statistics failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to get channel statistics' });
  }
});

/**
 * Get channel analytics
 */
router.get('/youtube/channel/analytics', auth, async (req, res) => {
  try {
    const { startDate, endDate, metrics } = req.query;
    
    // TODO: Get stored access token and channel ID for user
    const youtubeService = new YouTubeService();
    // youtubeService.setAccessToken(userTokenData);
    
    const analytics = await youtubeService.getChannelAnalytics('channelId', {
      startDate,
      endDate,
      metrics
    });
    
    res.json(analytics);
  } catch (error) {
    logger.error('YouTube channel analytics failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to get channel analytics' });
  }
});

/**
 * Get audience demographics
 */
router.get('/youtube/channel/demographics', auth, async (req, res) => {
  try {
    // TODO: Get stored access token and channel ID for user
    const youtubeService = new YouTubeService();
    // youtubeService.setAccessToken(userTokenData);
    
    const demographics = await youtubeService.getAudienceDemographics('channelId');
    
    res.json(demographics);
  } catch (error) {
    logger.error('YouTube demographics failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to get audience demographics' });
  }
});

// ===== TIKTOK ROUTES =====

/**
 * Initialize TikTok OAuth
 */
router.post('/tiktok/oauth/init', auth, async (req, res) => {
  try {
    const tiktokService = new TikTokService();
    const { authUrl, state } = await tiktokService.initializeOAuth(req.user.id);
    
    res.json({ authUrl, state });
  } catch (error) {
    logger.error('TikTok OAuth init failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to initialize TikTok OAuth' });
  }
});

/**
 * TikTok OAuth callback
 */
router.get('/tiktok/callback', async (req, res) => {
  try {
    const { code, state } = req.query;
    
    // TODO: Get userId from state
    const userId = 'extracted-from-state';
    
    const tiktokService = new TikTokService();
    const result = await tiktokService.completeOAuth(code, state, userId);
    
    // TODO: Store token and user data in database
    
    res.redirect('/dashboard?tiktok=connected');
  } catch (error) {
    logger.error('TikTok OAuth callback failed', { error: error.message });
    res.redirect('/dashboard?tiktok=error');
  }
});

/**
 * Get TikTok creator profile
 */
router.get('/tiktok/profile', auth, async (req, res) => {
  try {
    // TODO: Get stored access token for user
    const tiktokService = new TikTokService();
    
    const profile = await tiktokService.getCreatorProfile('accessToken');
    
    res.json(profile);
  } catch (error) {
    logger.error('TikTok profile retrieval failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to get TikTok profile' });
  }
});

/**
 * Get TikTok user videos
 */
router.get('/tiktok/videos', auth, async (req, res) => {
  try {
    const { maxCount, cursor } = req.query;
    
    // TODO: Get stored access token for user
    const tiktokService = new TikTokService();
    
    const videos = await tiktokService.getUserVideos('accessToken', {
      max_count: parseInt(maxCount) || 20,
      cursor: parseInt(cursor) || 0
    });
    
    res.json(videos);
  } catch (error) {
    logger.error('TikTok videos retrieval failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to get TikTok videos' });
  }
});

/**
 * Get TikTok video insights
 */
router.post('/tiktok/videos/insights',
  auth,
  [body('videoIds').isArray().withMessage('Video IDs array is required')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // TODO: Get stored access token for user
      const tiktokService = new TikTokService();
      
      const insights = await tiktokService.getVideoInsights('accessToken', req.body.videoIds);
      
      res.json(insights);
    } catch (error) {
      logger.error('TikTok video insights failed', { error: error.message, userId: req.user.id });
      res.status(500).json({ error: 'Failed to get video insights' });
    }
  }
);

// ===== GENERAL INTEGRATION ROUTES =====

/**
 * Get integration status for user
 */
router.get('/status', auth, async (req, res) => {
  try {
    // TODO: Query database for user's connected integrations
    const integrationStatus = {
      docusign: { connected: false, lastSync: null },
      hellosign: { connected: false, lastSync: null },
      carta: { connected: false, lastSync: null },
      stripe: { connected: false, lastSync: null },
      youtube: { connected: false, lastSync: null, channelId: null },
      tiktok: { connected: false, lastSync: null, openId: null }
    };
    
    res.json(integrationStatus);
  } catch (error) {
    logger.error('Integration status check failed', { error: error.message, userId: req.user.id });
    res.status(500).json({ error: 'Failed to get integration status' });
  }
});

/**
 * Disconnect integration
 */
router.delete('/:service/disconnect',
  auth,
  [param('service').isIn(['docusign', 'hellosign', 'carta', 'stripe', 'youtube', 'tiktok']).withMessage('Invalid service')],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { service } = req.params;
      
      // TODO: Remove tokens and connection data from database
      // TODO: Revoke tokens if the service supports it
      
      logger.info('Integration disconnected', {
        service,
        userId: req.user.id
      });
      
      res.json({ message: `${service} integration disconnected successfully` });
    } catch (error) {
      logger.error('Integration disconnect failed', { 
        error: error.message, 
        userId: req.user.id,
        service: req.params.service 
      });
      res.status(500).json({ error: 'Failed to disconnect integration' });
    }
  }
);

module.exports = router;