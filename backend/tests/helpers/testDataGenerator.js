/**
 * Test Data Generator
 * Uses Faker.js to generate realistic test data
 */

const { faker } = require('@faker-js/faker');

class TestDataGenerator {
  /**
   * Generate a test user
   * @param {Object} overrides - Override default values
   * @returns {Object} User object
   */
  static generateUser(overrides = {}) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    
    return {
      id: faker.string.uuid(),
      email: faker.internet.email(firstName, lastName).toLowerCase(),
      username: faker.internet.username(firstName, lastName).toLowerCase(),
      firstName,
      lastName,
      password: 'TestPassword123!',
      hashedPassword: '$2b$10$test.hash.password.example',
      role: 'user',
      type: faker.helpers.arrayElement(['creator', 'brand']),
      isEmailVerified: true,
      isActive: true,
      createdAt: faker.date.past(),
      updatedAt: faker.date.recent(),
      ...overrides
    };
  }

  /**
   * Generate a test creator profile
   * @param {Object} overrides - Override default values
   * @returns {Object} Creator profile object
   */
  static generateCreatorProfile(overrides = {}) {
    return {
      id: faker.string.uuid(),
      userId: faker.string.uuid(),
      displayName: faker.person.fullName(),
      bio: faker.lorem.paragraph(),
      categories: faker.helpers.arrayElements(['tech', 'lifestyle', 'fashion', 'food', 'travel'], 2),
      socialMedia: {
        instagram: {
          handle: faker.internet.username(),
          followers: faker.number.int({ min: 1000, max: 1000000 }),
          engagementRate: faker.number.float({ min: 1, max: 10, precision: 0.01 })
        },
        tiktok: {
          handle: faker.internet.username(),
          followers: faker.number.int({ min: 500, max: 500000 }),
          engagementRate: faker.number.float({ min: 2, max: 15, precision: 0.01 })
        },
        youtube: {
          handle: faker.internet.username(),
          subscribers: faker.number.int({ min: 100, max: 100000 }),
          views: faker.number.int({ min: 1000, max: 1000000 })
        }
      },
      location: {
        city: faker.location.city(),
        state: faker.location.state(),
        country: faker.location.country()
      },
      demographics: {
        age: faker.number.int({ min: 18, max: 65 }),
        gender: faker.helpers.arrayElement(['male', 'female', 'non-binary', 'prefer-not-to-say'])
      },
      rates: {
        postRate: faker.number.int({ min: 100, max: 10000 }),
        storyRate: faker.number.int({ min: 50, max: 2000 }),
        videoRate: faker.number.int({ min: 200, max: 15000 })
      },
      isVerified: faker.datatype.boolean(),
      rating: faker.number.float({ min: 3, max: 5, precision: 0.1 }),
      completedCampaigns: faker.number.int({ min: 0, max: 50 }),
      ...overrides
    };
  }

  /**
   * Generate a test brand profile
   * @param {Object} overrides - Override default values
   * @returns {Object} Brand profile object
   */
  static generateBrandProfile(overrides = {}) {
    return {
      id: faker.string.uuid(),
      userId: faker.string.uuid(),
      companyName: faker.company.name(),
      description: faker.company.catchPhrase(),
      industry: faker.helpers.arrayElement(['tech', 'fashion', 'food', 'beauty', 'travel', 'fitness', 'gaming']),
      website: faker.internet.url(),
      size: faker.helpers.arrayElement(['startup', 'small', 'medium', 'large', 'enterprise']),
      location: {
        city: faker.location.city(),
        state: faker.location.state(),
        country: faker.location.country()
      },
      budget: {
        min: faker.number.int({ min: 1000, max: 10000 }),
        max: faker.number.int({ min: 10000, max: 100000 }),
        currency: 'USD'
      },
      targetAudience: {
        ageRange: { min: 18, max: 45 },
        interests: faker.helpers.arrayElements(['tech', 'lifestyle', 'fashion', 'travel'], 3),
        demographics: faker.helpers.arrayElement(['all', 'male', 'female'])
      },
      preferredPlatforms: faker.helpers.arrayElements(['instagram', 'tiktok', 'youtube', 'twitter'], 2),
      isVerified: faker.datatype.boolean(),
      rating: faker.number.float({ min: 3, max: 5, precision: 0.1 }),
      completedCampaigns: faker.number.int({ min: 0, max: 100 }),
      ...overrides
    };
  }

  /**
   * Generate a test campaign
   * @param {Object} overrides - Override default values
   * @returns {Object} Campaign object
   */
  static generateCampaign(overrides = {}) {
    return {
      id: faker.string.uuid(),
      brandId: faker.string.uuid(),
      title: faker.company.catchPhrase(),
      description: faker.lorem.paragraphs(2),
      requirements: faker.lorem.paragraph(),
      budget: faker.number.int({ min: 1000, max: 50000 }),
      startDate: faker.date.future(),
      endDate: faker.date.future(),
      platforms: faker.helpers.arrayElements(['instagram', 'tiktok', 'youtube'], 2),
      categories: faker.helpers.arrayElements(['tech', 'lifestyle', 'fashion'], 1),
      targetAudience: {
        ageRange: { min: 18, max: 35 },
        location: ['US', 'CA'],
        interests: faker.helpers.arrayElements(['tech', 'gaming', 'lifestyle'], 2)
      },
      deliverables: [
        {
          type: 'post',
          quantity: faker.number.int({ min: 1, max: 5 }),
          specifications: faker.lorem.sentence()
        }
      ],
      status: faker.helpers.arrayElement(['draft', 'active', 'paused', 'completed', 'cancelled']),
      applications: [],
      createdAt: faker.date.past(),
      updatedAt: faker.date.recent(),
      ...overrides
    };
  }

  /**
   * Generate a test match
   * @param {Object} overrides - Override default values
   * @returns {Object} Match object
   */
  static generateMatch(overrides = {}) {
    return {
      id: faker.string.uuid(),
      creatorId: faker.string.uuid(),
      brandId: faker.string.uuid(),
      campaignId: faker.string.uuid(),
      score: faker.number.float({ min: 0.5, max: 1.0, precision: 0.01 }),
      factors: {
        audienceMatch: faker.number.float({ min: 0.5, max: 1.0, precision: 0.01 }),
        engagementRate: faker.number.float({ min: 0.5, max: 1.0, precision: 0.01 }),
        contentQuality: faker.number.float({ min: 0.5, max: 1.0, precision: 0.01 }),
        budgetAlignment: faker.number.float({ min: 0.5, max: 1.0, precision: 0.01 })
      },
      status: faker.helpers.arrayElement(['pending', 'liked', 'passed', 'matched']),
      createdAt: faker.date.recent(),
      ...overrides
    };
  }

  /**
   * Generate a test agreement
   * @param {Object} overrides - Override default values
   * @returns {Object} Agreement object
   */
  static generateAgreement(overrides = {}) {
    return {
      id: faker.string.uuid(),
      creatorId: faker.string.uuid(),
      brandId: faker.string.uuid(),
      campaignId: faker.string.uuid(),
      terms: {
        compensation: faker.number.int({ min: 500, max: 5000 }),
        deliverables: [
          {
            type: 'instagram_post',
            quantity: 1,
            timeline: '7 days'
          }
        ],
        timeline: '14 days',
        revisions: 2,
        exclusivity: '30 days',
        usage_rights: '1 year'
      },
      status: faker.helpers.arrayElement(['draft', 'pending_creator', 'pending_brand', 'signed', 'executed', 'cancelled']),
      signatures: {
        creator: null,
        brand: null
      },
      createdAt: faker.date.recent(),
      updatedAt: faker.date.recent(),
      ...overrides
    };
  }

  /**
   * Generate test API response
   * @param {Object} data - Response data
   * @param {boolean} success - Success status
   * @returns {Object} API response object
   */
  static generateApiResponse(data = {}, success = true) {
    return {
      success,
      data: success ? data : null,
      error: success ? null : 'Test error message',
      message: success ? 'Operation successful' : 'Operation failed',
      timestamp: new Date().toISOString(),
      requestId: faker.string.uuid()
    };
  }

  /**
   * Generate multiple instances of any type
   * @param {Function} generator - Generator function
   * @param {number} count - Number of instances to generate
   * @param {Object} overrides - Override values
   * @returns {Array} Array of generated objects
   */
  static generateMultiple(generator, count = 5, overrides = {}) {
    return Array.from({ length: count }, () => generator(overrides));
  }
}

module.exports = TestDataGenerator;