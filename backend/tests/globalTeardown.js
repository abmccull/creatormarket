/**
 * Jest Global Teardown
 * Runs once after all tests
 */

module.exports = async () => {
  console.log('🧹 Starting global test teardown...');

  // Clean up test database
  try {
    // Add cleanup logic here
    console.log('🗑️  Cleaning up test database...');
  } catch (error) {
    console.warn('Warning: Could not clean up test database:', error.message);
  }

  // Stop test services if needed
  if (process.env.CI !== 'true') {
    // Stop Docker containers or other services
    console.log('🛑 Stopping test services...');
  }

  console.log('✅ Global test teardown complete');
};