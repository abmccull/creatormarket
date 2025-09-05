const Joi = require('joi');

const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property]);
    if (error) {
      const err = new Error('Validation Error');
      err.isJoi = true;
      err.details = error.details;
      return next(err);
    }
    next();
  };
};

// Common validation schemas
const schemas = {
  // User registration
  signup: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).max(128).required(),
    role: Joi.string().valid('creator', 'brand').required(),
    firstName: Joi.string().min(1).max(50),
    lastName: Joi.string().min(1).max(50)
  }),

  // User login
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  // Profile updates
  updateProfile: Joi.object({
    firstName: Joi.string().min(1).max(50),
    lastName: Joi.string().min(1).max(50),
    bio: Joi.string().max(1000),
    avatar: Joi.string().uri(),
    // Creator specific
    youtubeId: Joi.string().max(100),
    tiktokId: Joi.string().max(100),
    followerCount: Joi.number().integer().min(0),
    engagementRate: Joi.number().min(0).max(100),
    // Brand specific
    companyName: Joi.string().max(100),
    industry: Joi.string().max(50),
    website: Joi.string().uri(),
    idealProfile: Joi.object()
  }),

  // Social account connection
  connectSocial: Joi.object({
    platform: Joi.string().valid('youtube', 'tiktok').required(),
    accountId: Joi.string().required(),
    accessToken: Joi.string(),
    refreshToken: Joi.string()
  }),

  // Match actions
  swipeAction: Joi.object({
    action: Joi.string().valid('like', 'dislike').required(),
    targetId: Joi.string().uuid().required()
  }),

  // Negotiation message
  negotiationMessage: Joi.object({
    message: Joi.string().max(1000),
    equitySplit: Joi.object({
      creatorPercentage: Joi.number().min(0).max(100),
      brandPercentage: Joi.number().min(0).max(100),
      terms: Joi.string().max(500)
    })
  }),

  // Search filters
  searchCreators: Joi.object({
    minFollowers: Joi.number().integer().min(0),
    maxFollowers: Joi.number().integer().min(0),
    minEngagement: Joi.number().min(0).max(100),
    platforms: Joi.array().items(Joi.string().valid('youtube', 'tiktok')),
    industries: Joi.array().items(Joi.string()),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20)
  }),

  searchBrands: Joi.object({
    industries: Joi.array().items(Joi.string()),
    fundingStage: Joi.array().items(Joi.string()),
    targetAudience: Joi.string(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20)
  }),

  // Query parameters
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20)
  }),

  // UUID parameter
  uuid: Joi.string().uuid().required()
};

// Specific validators
const validateSignup = validate(schemas.signup);
const validateLogin = validate(schemas.login);
const validateUpdateProfile = validate(schemas.updateProfile);
const validateConnectSocial = validate(schemas.connectSocial);
const validateSwipeAction = validate(schemas.swipeAction);
const validateNegotiationMessage = validate(schemas.negotiationMessage);
const validateSearchCreators = validate(schemas.searchCreators, 'query');
const validateSearchBrands = validate(schemas.searchBrands, 'query');
const validatePagination = validate(schemas.pagination, 'query');
const validateUuid = validate(schemas.uuid, 'params');

module.exports = {
  validate,
  schemas,
  validateSignup,
  validateLogin,
  validateUpdateProfile,
  validateConnectSocial,
  validateSwipeAction,
  validateNegotiationMessage,
  validateSearchCreators,
  validateSearchBrands,
  validatePagination,
  validateUuid
};