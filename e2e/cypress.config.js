const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    supportFile: 'e2e/cypress/support/e2e.js',
    specPattern: 'e2e/cypress/specs/**/*.cy.{js,jsx,ts,tsx}',
    fixturesFolder: 'e2e/cypress/fixtures',
    screenshotsFolder: 'e2e/cypress/screenshots',
    videosFolder: 'e2e/cypress/videos',
    video: true,
    screenshot: true,
    screenshotOnRunFailure: true,
    viewportWidth: 1280,
    viewportHeight: 720,
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    pageLoadTimeout: 30000,
    watchForFileChanges: true,
    retries: {
      runMode: 2,
      openMode: 0,
    },
    env: {
      // Test environment variables
      API_URL: 'http://localhost:3001',
      TEST_USER_EMAIL: 'test@example.com',
      TEST_USER_PASSWORD: 'TestPassword123!',
      TEST_CREATOR_EMAIL: 'creator@example.com',
      TEST_BRAND_EMAIL: 'brand@example.com',
    },
    setupNodeEvents(on, config) {
      // implement node event listeners here
      
      // Code coverage collection
      require('@cypress/code-coverage/task')(on, config);
      
      // Custom tasks
      on('task', {
        // Database seeding
        seedDatabase() {
          return require('./shared/database-seed').seedTestData();
        },
        
        // Database cleanup
        cleanDatabase() {
          return require('./shared/database-seed').cleanTestData();
        },
        
        // Generate test data
        generateTestUser(userType = 'creator') {
          return require('./shared/test-data-generator').generateUser(userType);
        },
        
        // Mock external services
        mockExternalAPI(service, endpoint, response) {
          return require('./shared/api-mocks').mockService(service, endpoint, response);
        },
        
        // File operations
        readFile(filename) {
          const fs = require('fs');
          const path = require('path');
          return fs.readFileSync(path.join(__dirname, filename), 'utf8');
        },
        
        // Log custom events
        log(message) {
          console.log(message);
          return null;
        },
      });

      // Return config
      return config;
    },
  },
  
  component: {
    devServer: {
      framework: 'react',
      bundler: 'webpack',
    },
    supportFile: 'e2e/cypress/support/component.js',
    specPattern: 'src/**/*.cy.{js,jsx,ts,tsx}',
    fixturesFolder: 'e2e/cypress/fixtures',
  },
});