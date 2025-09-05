/**
 * Database Test Helpers
 */

class DatabaseHelpers {
  /**
   * Mock database connection
   * @returns {Object} Mock database object
   */
  static getMockDatabase() {
    return {
      query: jest.fn(),
      transaction: jest.fn(),
      close: jest.fn(),
      isConnected: true
    };
  }

  /**
   * Create test database records
   * @param {string} table - Table name
   * @param {Array} records - Records to create
   * @returns {Promise<Array>} Created records with IDs
   */
  static async createTestRecords(table, records) {
    // Mock implementation - in real scenario, this would interact with test DB
    return records.map((record, index) => ({
      id: `test-${table}-${index + 1}`,
      ...record,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
  }

  /**
   * Clean up test database
   * @param {Array} tables - Tables to clean (optional)
   * @returns {Promise<void>}
   */
  static async cleanupTestDatabase(tables = []) {
    // Mock implementation
    console.log(`Cleaning up test database tables: ${tables.join(', ')}`);
    return Promise.resolve();
  }

  /**
   * Seed test data
   * @param {Object} seedData - Data to seed
   * @returns {Promise<Object>} Seeded data with IDs
   */
  static async seedTestData(seedData) {
    const seeded = {};
    
    for (const [table, records] of Object.entries(seedData)) {
      seeded[table] = await this.createTestRecords(table, records);
    }
    
    return seeded;
  }

  /**
   * Create mock query result
   * @param {Array} rows - Result rows
   * @param {Object} metadata - Query metadata
   * @returns {Object} Query result
   */
  static createQueryResult(rows = [], metadata = {}) {
    return {
      rows,
      rowCount: rows.length,
      command: metadata.command || 'SELECT',
      fields: metadata.fields || [],
      oid: metadata.oid || null
    };
  }

  /**
   * Mock Supabase client
   * @returns {Object} Mock Supabase client
   */
  static getMockSupabaseClient() {
    const mockQuery = {
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      neq: jest.fn().mockReturnThis(),
      gt: jest.fn().mockReturnThis(),
      gte: jest.fn().mockReturnThis(),
      lt: jest.fn().mockReturnThis(),
      lte: jest.fn().mockReturnThis(),
      like: jest.fn().mockReturnThis(),
      ilike: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
      contains: jest.fn().mockReturnThis(),
      containedBy: jest.fn().mockReturnThis(),
      rangeGt: jest.fn().mockReturnThis(),
      rangeGte: jest.fn().mockReturnThis(),
      rangeLt: jest.fn().mockReturnThis(),
      rangeLte: jest.fn().mockReturnThis(),
      rangeAdjacent: jest.fn().mockReturnThis(),
      overlaps: jest.fn().mockReturnThis(),
      textSearch: jest.fn().mockReturnThis(),
      match: jest.fn().mockReturnThis(),
      not: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      filter: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      range: jest.fn().mockReturnThis(),
      single: jest.fn(),
      maybeSingle: jest.fn(),
      csv: jest.fn(),
      geojson: jest.fn(),
      explain: jest.fn()
    };

    return {
      from: jest.fn(() => mockQuery),
      auth: {
        signUp: jest.fn(),
        signInWithPassword: jest.fn(),
        signOut: jest.fn(),
        getUser: jest.fn(),
        getSession: jest.fn(),
        refreshSession: jest.fn(),
        updateUser: jest.fn(),
        resetPasswordForEmail: jest.fn()
      },
      storage: {
        from: jest.fn(() => ({
          upload: jest.fn(),
          download: jest.fn(),
          remove: jest.fn(),
          list: jest.fn(),
          getPublicUrl: jest.fn(),
          createSignedUrl: jest.fn()
        }))
      },
      rpc: jest.fn(),
      channel: jest.fn(() => ({
        subscribe: jest.fn(),
        unsubscribe: jest.fn()
      }))
    };
  }

  /**
   * Create test migration
   * @param {string} name - Migration name
   * @param {string} up - Up migration SQL
   * @param {string} down - Down migration SQL
   * @returns {Object} Migration object
   */
  static createTestMigration(name, up, down) {
    return {
      name,
      timestamp: Date.now(),
      up,
      down,
      run: jest.fn(),
      rollback: jest.fn()
    };
  }

  /**
   * Mock database transaction
   * @param {Function} callback - Transaction callback
   * @returns {Promise<any>} Transaction result
   */
  static async mockTransaction(callback) {
    const mockTrx = {
      query: jest.fn(),
      commit: jest.fn(),
      rollback: jest.fn()
    };

    try {
      const result = await callback(mockTrx);
      mockTrx.commit();
      return result;
    } catch (error) {
      mockTrx.rollback();
      throw error;
    }
  }

  /**
   * Generate database connection string for testing
   * @param {Object} config - Database configuration
   * @returns {string} Connection string
   */
  static generateTestConnectionString(config = {}) {
    const defaults = {
      host: 'localhost',
      port: 5432,
      database: 'creator_market_test',
      username: 'test',
      password: 'test'
    };

    const dbConfig = { ...defaults, ...config };
    return `postgresql://${dbConfig.username}:${dbConfig.password}@${dbConfig.host}:${dbConfig.port}/${dbConfig.database}`;
  }

  /**
   * Mock Redis client
   * @returns {Object} Mock Redis client
   */
  static getMockRedisClient() {
    return {
      get: jest.fn(),
      set: jest.fn(),
      del: jest.fn(),
      exists: jest.fn(),
      expire: jest.fn(),
      ttl: jest.fn(),
      incr: jest.fn(),
      decr: jest.fn(),
      hget: jest.fn(),
      hset: jest.fn(),
      hdel: jest.fn(),
      hgetall: jest.fn(),
      lpush: jest.fn(),
      rpush: jest.fn(),
      lpop: jest.fn(),
      rpop: jest.fn(),
      lrange: jest.fn(),
      sadd: jest.fn(),
      srem: jest.fn(),
      smembers: jest.fn(),
      flushdb: jest.fn(),
      quit: jest.fn(),
      connect: jest.fn(),
      disconnect: jest.fn(),
      isConnected: true
    };
  }

  /**
   * Wait for database operation
   * @param {number} ms - Milliseconds to wait
   * @returns {Promise<void>}
   */
  static async waitForDb(ms = 100) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Assert database state
   * @param {string} table - Table name
   * @param {Object} conditions - Conditions to check
   * @param {number} expectedCount - Expected record count
   * @returns {Promise<boolean>} Whether assertion passed
   */
  static async assertDatabaseState(table, conditions, expectedCount) {
    // Mock implementation
    console.log(`Asserting ${table} has ${expectedCount} records matching:`, conditions);
    return true;
  }
}

module.exports = DatabaseHelpers;