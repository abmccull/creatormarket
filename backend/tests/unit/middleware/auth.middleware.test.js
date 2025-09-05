/**
 * Auth Middleware Unit Tests
 */

const AuthMiddleware = require('../../../middleware/security/auth.middleware');
const AuthHelpers = require('../../helpers/authHelpers');
const TestDataGenerator = require('../../helpers/testDataGenerator');

// Mock dependencies
jest.mock('../../../utils/security/auth.utils');
jest.mock('../../../utils/security/audit.utils');
jest.mock('../../../config/security.config');

describe('AuthMiddleware', () => {
  let req, res, next;
  let mockAuthUtils, mockAuditUtils, mockSecurityConfig;

  beforeEach(() => {
    // Setup request/response/next mocks
    req = {
      headers: {},
      body: {},
      cookies: {},
      path: '/test',
      user: null,
      token: null
    };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      clearCookie: jest.fn().mockReturnThis()
    };
    next = jest.fn();

    // Mock AuthUtils
    mockAuthUtils = {
      extractBearerToken: jest.fn(),
      verifyAccessToken: jest.fn(),
      verifyRefreshToken: jest.fn(),
      verify2FAToken: jest.fn(),
      verifyApiSignature: jest.fn()
    };

    // Mock AuditUtils
    mockAuditUtils = {
      logAuthEvent: jest.fn().mockResolvedValue()
    };

    // Mock SecurityConfig
    mockSecurityConfig = {
      api: {
        requireSignature: false,
        signatureHeader: 'x-signature',
        timestampHeader: 'x-timestamp',
        maxTimestampAge: 300000
      }
    };

    // Setup mocks
    require('../../../utils/security/auth.utils').extractBearerToken = mockAuthUtils.extractBearerToken;
    require('../../../utils/security/auth.utils').verifyAccessToken = mockAuthUtils.verifyAccessToken;
    require('../../../utils/security/auth.utils').verifyRefreshToken = mockAuthUtils.verifyRefreshToken;
    require('../../../utils/security/auth.utils').verify2FAToken = mockAuthUtils.verify2FAToken;
    require('../../../utils/security/auth.utils').verifyApiSignature = mockAuthUtils.verifyApiSignature;
    require('../../../utils/security/audit.utils').logAuthEvent = mockAuditUtils.logAuthEvent;
    require('../../../config/security.config') = mockSecurityConfig;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('authenticateToken', () => {
    it('should authenticate user with valid token', async () => {
      // Arrange
      const token = 'valid-token';
      const user = TestDataGenerator.generateUser();
      
      req.headers.authorization = `Bearer ${token}`;
      mockAuthUtils.extractBearerToken.mockReturnValue(token);
      mockAuthUtils.verifyAccessToken.mockReturnValue(user);
      
      // Mock isTokenBlacklisted
      jest.spyOn(AuthMiddleware, 'isTokenBlacklisted').mockResolvedValue(false);

      const middleware = AuthMiddleware.authenticateToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(mockAuthUtils.extractBearerToken).toHaveBeenCalledWith(req.headers.authorization);
      expect(mockAuthUtils.verifyAccessToken).toHaveBeenCalledWith(token);
      expect(req.user).toEqual(user);
      expect(req.token).toBe(token);
      expect(next).toHaveBeenCalled();
      expect(mockAuditUtils.logAuthEvent).toHaveBeenCalledWith(
        'auth_success',
        { success: true, userId: user.id },
        req
      );
    });

    it('should return 401 when no token provided', async () => {
      // Arrange
      mockAuthUtils.extractBearerToken.mockReturnValue(null);
      const middleware = AuthMiddleware.authenticateToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Authentication required'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when token is invalid', async () => {
      // Arrange
      const token = 'invalid-token';
      
      req.headers.authorization = `Bearer ${token}`;
      mockAuthUtils.extractBearerToken.mockReturnValue(token);
      mockAuthUtils.verifyAccessToken.mockReturnValue(null);

      const middleware = AuthMiddleware.authenticateToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid or expired token'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when token is blacklisted', async () => {
      // Arrange
      const token = 'blacklisted-token';
      const user = TestDataGenerator.generateUser();
      
      req.headers.authorization = `Bearer ${token}`;
      mockAuthUtils.extractBearerToken.mockReturnValue(token);
      mockAuthUtils.verifyAccessToken.mockReturnValue(user);
      
      jest.spyOn(AuthMiddleware, 'isTokenBlacklisted').mockResolvedValue(true);

      const middleware = AuthMiddleware.authenticateToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Token has been revoked'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 500 on authentication error', async () => {
      // Arrange
      const token = 'valid-token';
      
      req.headers.authorization = `Bearer ${token}`;
      mockAuthUtils.extractBearerToken.mockReturnValue(token);
      mockAuthUtils.verifyAccessToken.mockImplementation(() => {
        throw new Error('Token verification failed');
      });

      const middleware = AuthMiddleware.authenticateToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Authentication failed'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('authenticateRefreshToken', () => {
    it('should authenticate user with valid refresh token from body', async () => {
      // Arrange
      const refreshToken = 'valid-refresh-token';
      const user = TestDataGenerator.generateUser();
      
      req.body.refreshToken = refreshToken;
      mockAuthUtils.verifyRefreshToken.mockReturnValue(user);

      const middleware = AuthMiddleware.authenticateRefreshToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(mockAuthUtils.verifyRefreshToken).toHaveBeenCalledWith(refreshToken);
      expect(req.user).toEqual(user);
      expect(req.refreshToken).toBe(refreshToken);
      expect(next).toHaveBeenCalled();
    });

    it('should authenticate user with valid refresh token from cookies', async () => {
      // Arrange
      const refreshToken = 'valid-refresh-token';
      const user = TestDataGenerator.generateUser();
      
      req.cookies.refreshToken = refreshToken;
      mockAuthUtils.verifyRefreshToken.mockReturnValue(user);

      const middleware = AuthMiddleware.authenticateRefreshToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(req.user).toEqual(user);
      expect(req.refreshToken).toBe(refreshToken);
      expect(next).toHaveBeenCalled();
    });

    it('should return 401 when no refresh token provided', async () => {
      // Arrange
      const middleware = AuthMiddleware.authenticateRefreshToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Refresh token required'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when refresh token is invalid', async () => {
      // Arrange
      const refreshToken = 'invalid-refresh-token';
      
      req.body.refreshToken = refreshToken;
      mockAuthUtils.verifyRefreshToken.mockReturnValue(null);

      const middleware = AuthMiddleware.authenticateRefreshToken();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid refresh token'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('authorize', () => {
    it('should allow access for user with correct role', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser({ role: 'admin' });
      req.user = user;

      const middleware = AuthMiddleware.authorize('admin', 'moderator');

      // Act
      await middleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalled();
    });

    it('should deny access for user with incorrect role', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser({ role: 'user' });
      req.user = user;

      const middleware = AuthMiddleware.authorize('admin', 'moderator');

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Insufficient permissions'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when user not authenticated', async () => {
      // Arrange
      const middleware = AuthMiddleware.authorize('admin');

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Authentication required'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('requirePermission', () => {
    it('should allow access for user with required permission', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser({
        permissions: ['read', 'write', 'delete']
      });
      req.user = user;

      const middleware = AuthMiddleware.requirePermission('write');

      // Act
      await middleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalled();
    });

    it('should deny access for user without required permission', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser({
        permissions: ['read']
      });
      req.user = user;

      const middleware = AuthMiddleware.requirePermission('write');

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Missing required permission: write'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when user not authenticated', async () => {
      // Arrange
      const middleware = AuthMiddleware.requirePermission('write');

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('authenticateApiKey', () => {
    it('should authenticate with valid API key', async () => {
      // Arrange
      const apiKey = 'test-api-key';
      req.headers['x-api-key'] = apiKey;

      jest.spyOn(AuthMiddleware, 'verifyApiKey').mockResolvedValue({
        id: 'key-id',
        name: 'Test API Key',
        permissions: ['*']
      });

      const middleware = AuthMiddleware.authenticateApiKey();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalled();
      expect(req.apiKey).toBeDefined();
    });

    it('should return 401 when no API key provided', async () => {
      // Arrange
      const middleware = AuthMiddleware.authenticateApiKey();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'API key required'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when API key is invalid', async () => {
      // Arrange
      const apiKey = 'invalid-api-key';
      req.headers['x-api-key'] = apiKey;

      jest.spyOn(AuthMiddleware, 'verifyApiKey').mockResolvedValue(null);

      const middleware = AuthMiddleware.authenticateApiKey();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid API key'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });

  describe('optionalAuth', () => {
    it('should set user when valid token provided', async () => {
      // Arrange
      const token = 'valid-token';
      const user = TestDataGenerator.generateUser();
      
      req.headers.authorization = `Bearer ${token}`;
      mockAuthUtils.extractBearerToken.mockReturnValue(token);
      mockAuthUtils.verifyAccessToken.mockReturnValue(user);
      
      jest.spyOn(AuthMiddleware, 'isTokenBlacklisted').mockResolvedValue(false);

      const middleware = AuthMiddleware.optionalAuth();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(req.user).toEqual(user);
      expect(req.token).toBe(token);
      expect(next).toHaveBeenCalled();
    });

    it('should continue without user when no token provided', async () => {
      // Arrange
      mockAuthUtils.extractBearerToken.mockReturnValue(null);

      const middleware = AuthMiddleware.optionalAuth();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(req.user).toBeNull();
      expect(next).toHaveBeenCalled();
    });

    it('should continue without user when token is invalid', async () => {
      // Arrange
      const token = 'invalid-token';
      
      req.headers.authorization = `Bearer ${token}`;
      mockAuthUtils.extractBearerToken.mockReturnValue(token);
      mockAuthUtils.verifyAccessToken.mockReturnValue(null);

      const middleware = AuthMiddleware.optionalAuth();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(req.user).toBeNull();
      expect(next).toHaveBeenCalled();
    });

    it('should continue without user on error', async () => {
      // Arrange
      const token = 'valid-token';
      
      req.headers.authorization = `Bearer ${token}`;
      mockAuthUtils.extractBearerToken.mockImplementation(() => {
        throw new Error('Token extraction failed');
      });

      const middleware = AuthMiddleware.optionalAuth();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(req.user).toBeNull();
      expect(next).toHaveBeenCalled();
    });
  });

  describe('userRateLimit', () => {
    it('should allow request within rate limit', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser();
      req.user = user;

      const middleware = AuthMiddleware.userRateLimit(100, 15 * 60 * 1000);

      // Act
      await middleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalled();
    });

    it('should skip rate limiting for unauthenticated users', async () => {
      // Arrange
      const middleware = AuthMiddleware.userRateLimit(100, 15 * 60 * 1000);

      // Act
      await middleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalled();
    });

    it('should return 429 when rate limit exceeded', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser();
      req.user = user;

      const middleware = AuthMiddleware.userRateLimit(1, 15 * 60 * 1000); // Very low limit

      // Act - Make multiple requests
      await middleware(req, res, next);
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: 'Rate limit exceeded'
        })
      );
    });
  });

  describe('logout', () => {
    it('should logout user and clear tokens', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser();
      const token = 'valid-token';
      req.user = user;
      req.token = token;
      req.session = { destroy: jest.fn() };

      jest.spyOn(AuthMiddleware, 'blacklistToken').mockResolvedValue();

      const middleware = AuthMiddleware.logout();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(AuthMiddleware.blacklistToken).toHaveBeenCalledWith(token);
      expect(req.session.destroy).toHaveBeenCalled();
      expect(res.clearCookie).toHaveBeenCalledWith('token');
      expect(res.clearCookie).toHaveBeenCalledWith('refreshToken');
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logged out successfully'
      });
    });

    it('should handle logout without token', async () => {
      // Arrange
      const middleware = AuthMiddleware.logout();

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logged out successfully'
      });
    });
  });

  describe('verifyOwnership', () => {
    it('should allow access for resource owner', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser();
      req.user = user;

      const resourceGetter = jest.fn().mockResolvedValue({
        id: 'resource-id',
        userId: user.id
      });

      const middleware = AuthMiddleware.verifyOwnership(resourceGetter);

      // Act
      await middleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalled();
      expect(req.resource).toBeDefined();
    });

    it('should allow access for admin', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser({ role: 'admin' });
      req.user = user;

      const resourceGetter = jest.fn().mockResolvedValue({
        id: 'resource-id',
        userId: 'different-user-id'
      });

      const middleware = AuthMiddleware.verifyOwnership(resourceGetter);

      // Act
      await middleware(req, res, next);

      // Assert
      expect(next).toHaveBeenCalled();
    });

    it('should deny access for non-owner', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser({ role: 'user' });
      req.user = user;

      const resourceGetter = jest.fn().mockResolvedValue({
        id: 'resource-id',
        userId: 'different-user-id'
      });

      const middleware = AuthMiddleware.verifyOwnership(resourceGetter);

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Access denied'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 404 for non-existent resource', async () => {
      // Arrange
      const user = TestDataGenerator.generateUser();
      req.user = user;

      const resourceGetter = jest.fn().mockResolvedValue(null);

      const middleware = AuthMiddleware.verifyOwnership(resourceGetter);

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Resource not found'
      });
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 401 when not authenticated', async () => {
      // Arrange
      const resourceGetter = jest.fn();
      const middleware = AuthMiddleware.verifyOwnership(resourceGetter);

      // Act
      await middleware(req, res, next);

      // Assert
      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: 'Authentication required'
      });
      expect(next).not.toHaveBeenCalled();
    });
  });
});