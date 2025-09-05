/**
 * UserService Unit Tests
 */

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserService = require('../../../src/services/userService');
const TestDataGenerator = require('../../helpers/testDataGenerator');

// Mock dependencies
jest.mock('bcrypt');
jest.mock('jsonwebtoken');
jest.mock('../../../src/config/database');
jest.mock('../../../src/config/config');

describe('UserService', () => {
  let mockSupabaseAdmin;
  let mockConfig;

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Mock Supabase admin client
    mockSupabaseAdmin = {
      from: jest.fn(() => ({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        update: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockReturnThis()
      }))
    };

    // Mock config
    mockConfig = {
      security: { bcryptRounds: 10 },
      jwt: {
        secret: 'test-secret',
        expiresIn: '15m',
        refreshExpiresIn: '7d'
      }
    };

    // Setup mocks
    require('../../../src/config/database').supabaseAdmin = mockSupabaseAdmin;
    require('../../../src/config/config').default = mockConfig;
  });

  describe('createUser', () => {
    it('should create a user with hashed password', async () => {
      // Arrange
      const userData = TestDataGenerator.generateUser({
        email: 'test@example.com',
        password: 'Password123!',
        role: 'creator',
        firstName: 'John',
        lastName: 'Doe'
      });

      const hashedPassword = 'hashed-password';
      const userId = 'user-id-123';

      bcrypt.hash.mockResolvedValue(hashedPassword);
      require('uuid').v4 = jest.fn().mockReturnValue(userId);

      mockSupabaseAdmin.from.mockReturnValue({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { ...userData, id: userId, password_hash: hashedPassword },
          error: null
        })
      });

      // Mock creator profile creation
      const creatorMock = {
        insert: jest.fn().mockResolvedValue({ error: null })
      };
      mockSupabaseAdmin.from.mockReturnValueOnce(creatorMock).mockReturnValueOnce(creatorMock);

      // Act
      const result = await UserService.createUser(userData);

      // Assert
      expect(bcrypt.hash).toHaveBeenCalledWith(userData.password, mockConfig.security.bcryptRounds);
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('users');
      expect(result).not.toHaveProperty('password_hash');
      expect(result.id).toBe(userId);
    });

    it('should create creator profile for creator role', async () => {
      // Arrange
      const userData = TestDataGenerator.generateUser({ role: 'creator' });
      const userId = 'user-id-123';

      bcrypt.hash.mockResolvedValue('hashed-password');
      require('uuid').v4 = jest.fn().mockReturnValue(userId);

      const userInsertMock = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { ...userData, id: userId },
          error: null
        })
      };

      const creatorInsertMock = {
        insert: jest.fn().mockResolvedValue({ error: null })
      };

      mockSupabaseAdmin.from
        .mockReturnValueOnce(userInsertMock)
        .mockReturnValueOnce(creatorInsertMock);

      // Act
      await UserService.createUser(userData);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('creators');
      expect(creatorInsertMock.insert).toHaveBeenCalledWith({
        user_id: userId,
        bio: null,
        youtube_id: null,
        tiktok_id: null,
        follower_count: 0,
        engagement_rate: 0
      });
    });

    it('should create brand profile for brand role', async () => {
      // Arrange
      const userData = TestDataGenerator.generateUser({ role: 'brand' });
      const userId = 'user-id-123';

      bcrypt.hash.mockResolvedValue('hashed-password');
      require('uuid').v4 = jest.fn().mockReturnValue(userId);

      const userInsertMock = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { ...userData, id: userId },
          error: null
        })
      };

      const brandInsertMock = {
        insert: jest.fn().mockResolvedValue({ error: null })
      };

      mockSupabaseAdmin.from
        .mockReturnValueOnce(userInsertMock)
        .mockReturnValueOnce(brandInsertMock);

      // Act
      await UserService.createUser(userData);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('brands');
      expect(brandInsertMock.insert).toHaveBeenCalledWith({
        user_id: userId,
        company_name: null,
        industry: null,
        ideal_profile: {}
      });
    });

    it('should cleanup user if profile creation fails', async () => {
      // Arrange
      const userData = TestDataGenerator.generateUser({ role: 'creator' });
      const userId = 'user-id-123';

      bcrypt.hash.mockResolvedValue('hashed-password');
      require('uuid').v4 = jest.fn().mockReturnValue(userId);

      const userInsertMock = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { ...userData, id: userId },
          error: null
        })
      };

      const creatorInsertMock = {
        insert: jest.fn().mockResolvedValue({ error: new Error('Profile creation failed') })
      };

      const userDeleteMock = {
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null })
      };

      mockSupabaseAdmin.from
        .mockReturnValueOnce(userInsertMock)
        .mockReturnValueOnce(creatorInsertMock)
        .mockReturnValueOnce(userDeleteMock);

      // Act & Assert
      await expect(UserService.createUser(userData)).rejects.toThrow('Profile creation failed');
      expect(userDeleteMock.delete).toHaveBeenCalled();
      expect(userDeleteMock.eq).toHaveBeenCalledWith('id', userId);
    });

    it('should throw error if user creation fails', async () => {
      // Arrange
      const userData = TestDataGenerator.generateUser();

      bcrypt.hash.mockResolvedValue('hashed-password');

      mockSupabaseAdmin.from.mockReturnValue({
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('Database error')
        })
      });

      // Act & Assert
      await expect(UserService.createUser(userData)).rejects.toThrow('Database error');
    });
  });

  describe('authenticateUser', () => {
    it('should authenticate user with valid credentials', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'Password123!';
      const hashedPassword = 'hashed-password';
      const user = TestDataGenerator.generateUser({
        email,
        password_hash: hashedPassword
      });

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: user,
          error: null
        })
      });

      bcrypt.compare.mockResolvedValue(true);

      // Act
      const result = await UserService.authenticateUser(email, password);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('users');
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
      expect(result).not.toHaveProperty('password_hash');
    });

    it('should throw error for non-existent user', async () => {
      // Arrange
      const email = 'nonexistent@example.com';
      const password = 'Password123!';

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('User not found')
        })
      });

      // Act & Assert
      await expect(UserService.authenticateUser(email, password)).rejects.toThrow('Invalid credentials');
    });

    it('should throw error for invalid password', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'WrongPassword';
      const user = TestDataGenerator.generateUser({ email });

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: user,
          error: null
        })
      });

      bcrypt.compare.mockResolvedValue(false);

      // Act & Assert
      await expect(UserService.authenticateUser(email, password)).rejects.toThrow('Invalid credentials');
    });
  });

  describe('generateTokens', () => {
    it('should generate access and refresh tokens', () => {
      // Arrange
      const user = TestDataGenerator.generateUser();
      const accessToken = 'access-token';
      const refreshToken = 'refresh-token';

      jwt.sign
        .mockReturnValueOnce(accessToken)
        .mockReturnValueOnce(refreshToken);

      // Act
      const result = UserService.generateTokens(user);

      // Assert
      expect(jwt.sign).toHaveBeenCalledTimes(2);
      expect(jwt.sign).toHaveBeenCalledWith(
        {
          userId: user.id,
          email: user.email,
          role: user.role
        },
        mockConfig.jwt.secret,
        { expiresIn: mockConfig.jwt.expiresIn }
      );
      expect(result).toEqual({ accessToken, refreshToken });
    });
  });

  describe('getUserProfile', () => {
    it('should get user profile with creator data', async () => {
      // Arrange
      const userId = 'user-id-123';
      const user = TestDataGenerator.generateUser({ id: userId, role: 'creator' });
      const creatorProfile = TestDataGenerator.generateCreatorProfile({ userId });

      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: user,
            error: null
          })
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: creatorProfile,
            error: null
          })
        });

      // Act
      const result = await UserService.getUserProfile(userId);

      // Assert
      expect(result).toHaveProperty('profile');
      expect(result.profile).toEqual(creatorProfile);
    });

    it('should get user profile with brand data', async () => {
      // Arrange
      const userId = 'user-id-123';
      const user = TestDataGenerator.generateUser({ id: userId, role: 'brand' });
      const brandProfile = TestDataGenerator.generateBrandProfile({ userId });

      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: user,
            error: null
          })
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: brandProfile,
            error: null
          })
        });

      // Act
      const result = await UserService.getUserProfile(userId);

      // Assert
      expect(result).toHaveProperty('profile');
      expect(result.profile).toEqual(brandProfile);
    });

    it('should throw error for non-existent user', async () => {
      // Arrange
      const userId = 'non-existent-id';

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('User not found')
        })
      });

      // Act & Assert
      await expect(UserService.getUserProfile(userId)).rejects.toThrow('User not found');
    });
  });

  describe('updateUserProfile', () => {
    it('should update creator profile', async () => {
      // Arrange
      const userId = 'user-id-123';
      const updateData = {
        bio: 'Updated bio',
        youtubeId: 'new-youtube-id',
        followerCount: 10000
      };

      const user = TestDataGenerator.generateUser({ id: userId, role: 'creator' });

      // Mock getUserProfile
      jest.spyOn(UserService, 'getUserProfile')
        .mockResolvedValueOnce(user)
        .mockResolvedValueOnce({ ...user, profile: updateData });

      mockSupabaseAdmin.from.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null })
      });

      // Act
      const result = await UserService.updateUserProfile(userId, updateData);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('creators');
      expect(result.profile).toMatchObject(updateData);
    });

    it('should update brand profile', async () => {
      // Arrange
      const userId = 'user-id-123';
      const updateData = {
        companyName: 'Updated Company',
        industry: 'tech'
      };

      const user = TestDataGenerator.generateUser({ id: userId, role: 'brand' });

      jest.spyOn(UserService, 'getUserProfile')
        .mockResolvedValueOnce(user)
        .mockResolvedValueOnce({ ...user, profile: updateData });

      mockSupabaseAdmin.from.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null })
      });

      // Act
      const result = await UserService.updateUserProfile(userId, updateData);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('brands');
      expect(result.profile).toMatchObject(updateData);
    });
  });

  describe('connectSocialAccount', () => {
    it('should connect YouTube account', async () => {
      // Arrange
      const userId = 'user-id-123';
      const socialData = {
        platform: 'youtube',
        accountId: 'youtube-channel-id',
        accessToken: 'access-token',
        refreshToken: 'refresh-token'
      };

      mockSupabaseAdmin.from.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null })
      });

      jest.spyOn(UserService, 'getUserProfile').mockResolvedValue({
        id: userId,
        profile: { youtube_id: socialData.accountId }
      });

      // Act
      const result = await UserService.connectSocialAccount(userId, socialData);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('creators');
      expect(result.profile.youtube_id).toBe(socialData.accountId);
    });

    it('should connect TikTok account', async () => {
      // Arrange
      const userId = 'user-id-123';
      const socialData = {
        platform: 'tiktok',
        accountId: 'tiktok-user-id',
        accessToken: 'access-token',
        refreshToken: 'refresh-token'
      };

      mockSupabaseAdmin.from.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null })
      });

      jest.spyOn(UserService, 'getUserProfile').mockResolvedValue({
        id: userId,
        profile: { tiktok_id: socialData.accountId }
      });

      // Act
      const result = await UserService.connectSocialAccount(userId, socialData);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('creators');
      expect(result.profile.tiktok_id).toBe(socialData.accountId);
    });
  });

  describe('getUsersByRole', () => {
    it('should get users by role with pagination', async () => {
      // Arrange
      const role = 'creator';
      const page = 1;
      const limit = 20;
      const users = TestDataGenerator.generateMultiple(
        TestDataGenerator.generateUser,
        5,
        { role }
      );

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: users,
          error: null
        })
      });

      // Act
      const result = await UserService.getUsersByRole(role, page, limit);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('users');
      expect(result).toHaveLength(5);
      expect(result.every(user => !user.hasOwnProperty('password_hash'))).toBe(true);
    });
  });

  describe('sanitizeUser', () => {
    it('should remove password_hash from user object', () => {
      // Arrange
      const user = {
        id: 'user-id',
        email: 'test@example.com',
        password_hash: 'hashed-password',
        role: 'user'
      };

      // Act
      const result = UserService.sanitizeUser(user);

      // Assert
      expect(result).not.toHaveProperty('password_hash');
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('role');
    });
  });
});