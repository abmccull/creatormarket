/**
 * MatchingService Unit Tests
 */

const MatchingService = require('../../../src/services/matchingService');
const TestDataGenerator = require('../../helpers/testDataGenerator');

// Mock dependencies
jest.mock('../../../src/config/database');
jest.mock('../../../src/config/config');
jest.mock('uuid');

describe('MatchingService', () => {
  let mockSupabaseAdmin;
  let mockConfig;

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock Supabase admin client
    mockSupabaseAdmin = {
      from: jest.fn(() => ({
        select: jest.fn().mockReturnThis(),
        insert: jest.fn().mockReturnThis(),
        update: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        neq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        single: jest.fn(),
        count: jest.fn()
      }))
    };

    // Mock config
    mockConfig = {
      matching: {
        defaultLimit: 20,
        maxMatches: 100
      }
    };

    // Setup mocks
    require('../../../src/config/database').supabaseAdmin = mockSupabaseAdmin;
    require('../../../src/config/config').default = mockConfig;
  });

  describe('getMatches', () => {
    it('should get matches for creator', async () => {
      // Arrange
      const userId = 'creator-id-123';
      const userRole = 'creator';
      const matches = TestDataGenerator.generateMultiple(
        TestDataGenerator.generateMatch,
        5,
        { creatorId: userId }
      );

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: matches,
          error: null
        })
      });

      // Act
      const result = await MatchingService.getMatches(userId, userRole);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('matches');
      expect(result).toEqual(matches);
    });

    it('should get matches for brand', async () => {
      // Arrange
      const userId = 'brand-id-123';
      const userRole = 'brand';
      const matches = TestDataGenerator.generateMultiple(
        TestDataGenerator.generateMatch,
        3,
        { brandId: userId }
      );

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: matches,
          error: null
        })
      });

      // Act
      const result = await MatchingService.getMatches(userId, userRole);

      // Assert
      expect(result).toEqual(matches);
    });

    it('should apply status filter', async () => {
      // Arrange
      const userId = 'creator-id-123';
      const userRole = 'creator';
      const filters = { status: 'pending' };
      const matches = TestDataGenerator.generateMultiple(
        TestDataGenerator.generateMatch,
        2,
        { status: 'pending' }
      );

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: matches,
          error: null
        })
      };

      mockSupabaseAdmin.from.mockReturnValue(mockQuery);

      // Act
      const result = await MatchingService.getMatches(userId, userRole, filters);

      // Assert
      expect(mockQuery.eq).toHaveBeenCalledWith('status', 'pending');
      expect(result).toEqual(matches);
    });

    it('should handle pagination', async () => {
      // Arrange
      const userId = 'creator-id-123';
      const userRole = 'creator';
      const page = 2;
      const limit = 10;
      const matches = TestDataGenerator.generateMultiple(
        TestDataGenerator.generateMatch,
        10
      );

      const mockQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: matches,
          error: null
        })
      };

      mockSupabaseAdmin.from.mockReturnValue(mockQuery);

      // Act
      await MatchingService.getMatches(userId, userRole, {}, page, limit);

      // Assert
      expect(mockQuery.range).toHaveBeenCalledWith(10, 19); // offset 10, range 10-19
    });

    it('should throw error on database error', async () => {
      // Arrange
      const userId = 'creator-id-123';
      const userRole = 'creator';

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        range: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('Database error')
        })
      });

      // Act & Assert
      await expect(MatchingService.getMatches(userId, userRole)).rejects.toThrow('Database error');
    });
  });

  describe('getMatchById', () => {
    it('should get match by id for authorized user', async () => {
      // Arrange
      const matchId = 'match-id-123';
      const userId = 'creator-id-123';
      const match = TestDataGenerator.generateMatch({
        id: matchId,
        creatorId: userId
      });

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: match,
          error: null
        })
      });

      // Act
      const result = await MatchingService.getMatchById(matchId, userId);

      // Assert
      expect(result).toEqual(match);
    });

    it('should throw error for non-existent match', async () => {
      // Arrange
      const matchId = 'non-existent-id';
      const userId = 'creator-id-123';

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: null,
          error: new Error('Match not found')
        })
      });

      // Act & Assert
      await expect(MatchingService.getMatchById(matchId, userId)).rejects.toThrow('Match not found');
    });

    it('should throw access denied for unauthorized user', async () => {
      // Arrange
      const matchId = 'match-id-123';
      const userId = 'unauthorized-user-id';
      const match = TestDataGenerator.generateMatch({
        id: matchId,
        creatorId: 'different-creator-id',
        brandId: 'different-brand-id'
      });

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: match,
          error: null
        })
      });

      // Act & Assert
      await expect(MatchingService.getMatchById(matchId, userId)).rejects.toThrow('Access denied');
    });
  });

  describe('createMatch', () => {
    it('should return existing match if already exists', async () => {
      // Arrange
      const creatorId = 'creator-id-123';
      const brandId = 'brand-id-123';
      const existingMatch = TestDataGenerator.generateMatch({ creatorId, brandId });

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: existingMatch,
          error: null
        })
      });

      // Act
      const result = await MatchingService.createMatch(creatorId, brandId);

      // Assert
      expect(result).toEqual(existingMatch);
    });

    it('should create new match if not exists', async () => {
      // Arrange
      const creatorId = 'creator-id-123';
      const brandId = 'brand-id-123';
      const matchId = 'new-match-id';
      const score = 0.85;

      const newMatch = TestDataGenerator.generateMatch({
        id: matchId,
        creatorId,
        brandId,
        score
      });

      // Mock UUID generation
      require('uuid').v4.mockReturnValue(matchId);

      // Mock no existing match
      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null
          })
        })
        // Mock creator data for scoring
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: TestDataGenerator.generateCreatorProfile(),
            error: null
          })
        })
        // Mock brand data for scoring
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: TestDataGenerator.generateBrandProfile(),
            error: null
          })
        })
        // Mock match insertion
        .mockReturnValueOnce({
          insert: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: newMatch,
            error: null
          })
        });

      // Act
      const result = await MatchingService.createMatch(creatorId, brandId);

      // Assert
      expect(result).toEqual(newMatch);
    });

    it('should throw error on database error during creation', async () => {
      // Arrange
      const creatorId = 'creator-id-123';
      const brandId = 'brand-id-123';

      // Mock no existing match
      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null
          })
        })
        // Mock creator data for scoring
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: TestDataGenerator.generateCreatorProfile(),
            error: null
          })
        })
        // Mock brand data for scoring
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: TestDataGenerator.generateBrandProfile(),
            error: null
          })
        })
        // Mock match insertion error
        .mockReturnValueOnce({
          insert: jest.fn().mockReturnThis(),
          select: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: new Error('Database error')
          })
        });

      // Act & Assert
      await expect(MatchingService.createMatch(creatorId, brandId)).rejects.toThrow('Database error');
    });
  });

  describe('updateMatchStatus', () => {
    it('should update match status to accepted on like', async () => {
      // Arrange
      const matchId = 'match-id-123';
      const userId = 'creator-id-123';
      const action = 'like';
      const match = TestDataGenerator.generateMatch({
        id: matchId,
        creatorId: userId
      });

      // Mock getMatchById
      jest.spyOn(MatchingService, 'getMatchById').mockResolvedValue(match);

      // Mock update
      mockSupabaseAdmin.from.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { ...match, status: 'accepted' },
          error: null
        })
      });

      // Mock initializeNegotiation
      jest.spyOn(MatchingService, 'initializeNegotiation').mockResolvedValue();

      // Act
      const result = await MatchingService.updateMatchStatus(matchId, userId, action);

      // Assert
      expect(result.status).toBe('accepted');
      expect(MatchingService.initializeNegotiation).toHaveBeenCalledWith(matchId);
    });

    it('should update match status to rejected on pass', async () => {
      // Arrange
      const matchId = 'match-id-123';
      const userId = 'creator-id-123';
      const action = 'pass';
      const match = TestDataGenerator.generateMatch({
        id: matchId,
        creatorId: userId
      });

      jest.spyOn(MatchingService, 'getMatchById').mockResolvedValue(match);

      mockSupabaseAdmin.from.mockReturnValue({
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { ...match, status: 'rejected' },
          error: null
        })
      });

      jest.spyOn(MatchingService, 'initializeNegotiation').mockResolvedValue();

      // Act
      const result = await MatchingService.updateMatchStatus(matchId, userId, action);

      // Assert
      expect(result.status).toBe('rejected');
      expect(MatchingService.initializeNegotiation).not.toHaveBeenCalled();
    });
  });

  describe('initializeNegotiation', () => {
    it('should create negotiation if not exists', async () => {
      // Arrange
      const matchId = 'match-id-123';

      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null
          })
        })
        .mockReturnValueOnce({
          insert: jest.fn().mockResolvedValue({
            error: null
          })
        });

      // Act
      await MatchingService.initializeNegotiation(matchId);

      // Assert
      expect(mockSupabaseAdmin.from).toHaveBeenCalledWith('negotiations');
    });

    it('should not create negotiation if already exists', async () => {
      // Arrange
      const matchId = 'match-id-123';
      const existingNegotiation = { match_id: matchId };

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: existingNegotiation,
          error: null
        })
      });

      // Act
      await MatchingService.initializeNegotiation(matchId);

      // Assert - Only called once for checking existence
      expect(mockSupabaseAdmin.from).toHaveBeenCalledTimes(1);
    });
  });

  describe('findPotentialMatches', () => {
    it('should find potential brand matches for creator', async () => {
      // Arrange
      const userId = 'creator-id-123';
      const userRole = 'creator';
      const brands = TestDataGenerator.generateMultiple(
        TestDataGenerator.generateBrandProfile,
        3
      );

      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          neq: jest.fn().mockReturnThis(),
          limit: jest.fn().mockResolvedValue({
            data: brands,
            error: null
          })
        });

      // Mock scoring calls
      jest.spyOn(MatchingService, 'calculateCompatibilityScore')
        .mockResolvedValueOnce(0.8)
        .mockResolvedValueOnce(0.6)
        .mockResolvedValueOnce(0.9);

      // Act
      const result = await MatchingService.findPotentialMatches(userId, userRole, 3);

      // Assert
      expect(result).toHaveLength(3);
      expect(result[0].compatibility_score).toBe(0.9); // Highest score first
      expect(result[1].compatibility_score).toBe(0.8);
      expect(result[2].compatibility_score).toBe(0.6);
    });

    it('should find potential creator matches for brand', async () => {
      // Arrange
      const userId = 'brand-id-123';
      const userRole = 'brand';
      const creators = TestDataGenerator.generateMultiple(
        TestDataGenerator.generateCreatorProfile,
        2
      );

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        neq: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: creators,
          error: null
        })
      });

      jest.spyOn(MatchingService, 'calculateCompatibilityScore')
        .mockResolvedValueOnce(0.7)
        .mockResolvedValueOnce(0.5);

      // Act
      const result = await MatchingService.findPotentialMatches(userId, userRole, 2);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].compatibility_score).toBe(0.7);
      expect(result[1].compatibility_score).toBe(0.5);
    });
  });

  describe('calculateCompatibilityScore', () => {
    it('should calculate compatibility score', async () => {
      // Arrange
      const creatorId = 'creator-id-123';
      const brandId = 'brand-id-123';
      const creator = TestDataGenerator.generateCreatorProfile({
        followerCount: 10000,
        engagementRate: 5.5
      });
      const brand = TestDataGenerator.generateBrandProfile({
        industry: 'tech'
      });

      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: creator,
            error: null
          })
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: brand,
            error: null
          })
        });

      // Act
      const result = await MatchingService.calculateCompatibilityScore(creatorId, brandId);

      // Assert
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(1);
    });

    it('should return default score on missing data', async () => {
      // Arrange
      const creatorId = 'creator-id-123';
      const brandId = 'brand-id-123';

      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null
          })
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null
          })
        });

      // Act
      const result = await MatchingService.calculateCompatibilityScore(creatorId, brandId);

      // Assert
      expect(result).toBe(0.5);
    });

    it('should return default score on error', async () => {
      // Arrange
      const creatorId = 'creator-id-123';
      const brandId = 'brand-id-123';

      mockSupabaseAdmin.from.mockImplementation(() => {
        throw new Error('Database error');
      });

      // Act
      const result = await MatchingService.calculateCompatibilityScore(creatorId, brandId);

      // Assert
      expect(result).toBe(0.5);
    });
  });

  describe('placeholderAIScoring', () => {
    it('should calculate score based on creator and brand data', () => {
      // Arrange
      const creator = {
        follower_count: 10000,
        engagement_rate: 4.5,
        youtube_id: 'youtube-id',
        tiktok_id: 'tiktok-id'
      };
      const brand = {
        ideal_profile: {
          min_followers: 5000,
          platforms: ['youtube', 'tiktok'],
          target_niches: ['tech']
        }
      };

      // Mock Math.random to be deterministic for testing
      const originalRandom = Math.random;
      Math.random = jest.fn().mockReturnValue(0.5);

      // Act
      const result = MatchingService.placeholderAIScoring(creator, brand);

      // Assert
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(1);

      // Restore Math.random
      Math.random = originalRandom;
    });

    it('should handle missing ideal profile', () => {
      // Arrange
      const creator = {
        follower_count: 1000,
        engagement_rate: 2.0
      };
      const brand = {
        ideal_profile: null
      };

      // Act
      const result = MatchingService.placeholderAIScoring(creator, brand);

      // Assert
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(1);
    });
  });

  describe('getMatchStats', () => {
    it('should get match statistics for user', async () => {
      // Arrange
      const userId = 'creator-id-123';
      const userRole = 'creator';

      mockSupabaseAdmin.from
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({
            data: new Array(10), // 10 total matches
            error: null
          })
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          data: new Array(3), // 3 accepted matches
          error: null
        })
        .mockReturnValueOnce({
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          data: new Array(5), // 5 pending matches
          error: null
        });

      // Act
      const result = await MatchingService.getMatchStats(userId, userRole);

      // Assert
      expect(result).toEqual({
        total: 10,
        accepted: 3,
        pending: 5,
        rejected: 2
      });
    });

    it('should handle missing data gracefully', async () => {
      // Arrange
      const userId = 'creator-id-123';
      const userRole = 'creator';

      mockSupabaseAdmin.from.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        data: null,
        error: null
      });

      // Act
      const result = await MatchingService.getMatchStats(userId, userRole);

      // Assert
      expect(result).toEqual({
        total: 0,
        accepted: 0,
        pending: 0,
        rejected: 0
      });
    });
  });
});