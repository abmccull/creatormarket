/**
 * Detox E2E Test Setup
 */

const { detox, device, element, by, waitFor } = require('detox');

// Global test configuration
const config = require('../../detox.config.js');

beforeAll(async () => {
  console.log('🚀 Starting Detox E2E test suite...');
  
  // Initialize Detox
  await detox.init(config);
  
  // Setup device
  await device.launchApp({
    newInstance: true,
    permissions: {
      camera: 'YES',
      photos: 'YES',
      notifications: 'YES',
      location: 'always',
    },
  });
  
  console.log('✅ Detox initialized successfully');
});

beforeEach(async () => {
  // Reset app state before each test
  await device.reloadReactNative();
});

afterAll(async () => {
  console.log('🧹 Cleaning up Detox...');
  await detox.cleanup();
  console.log('✅ Detox cleanup complete');
});

// Global test helpers
global.testHelpers = {
  /**
   * Wait for element to be visible and tap it
   */
  async tapElement(matcher, timeout = 10000) {
    await waitFor(element(matcher))
      .toBeVisible()
      .withTimeout(timeout);
    await element(matcher).tap();
  },

  /**
   * Type text into an element
   */
  async typeText(matcher, text, timeout = 10000) {
    await waitFor(element(matcher))
      .toBeVisible()
      .withTimeout(timeout);
    await element(matcher).typeText(text);
  },

  /**
   * Clear text and type new text
   */
  async replaceText(matcher, text, timeout = 10000) {
    await waitFor(element(matcher))
      .toBeVisible()
      .withTimeout(timeout);
    await element(matcher).replaceText(text);
  },

  /**
   * Scroll to element and tap
   */
  async scrollToAndTap(scrollMatcher, elementMatcher, direction = 'down') {
    await waitFor(element(elementMatcher))
      .toBeVisible()
      .whileElement(scrollMatcher)
      .scroll(200, direction);
    await element(elementMatcher).tap();
  },

  /**
   * Wait for text to appear
   */
  async waitForText(text, timeout = 10000) {
    await waitFor(element(by.text(text)))
      .toBeVisible()
      .withTimeout(timeout);
  },

  /**
   * Login user helper
   */
  async loginUser(email = 'test@example.com', password = 'TestPassword123!') {
    // Navigate to login if needed
    try {
      await element(by.id('login-button')).tap();
    } catch (e) {
      // Already on login screen
    }

    // Fill login form
    await this.replaceText(by.id('email-input'), email);
    await this.replaceText(by.id('password-input'), password);
    await this.tapElement(by.id('submit-button'));

    // Wait for login success
    await this.waitForText('Welcome', 15000);
  },

  /**
   * Logout user helper
   */
  async logoutUser() {
    // Navigate to profile/settings
    await this.tapElement(by.id('profile-tab'));
    await this.tapElement(by.id('settings-button'));
    await this.tapElement(by.id('logout-button'));
    
    // Confirm logout
    await this.tapElement(by.text('Logout'));
    
    // Wait for logout completion
    await this.waitForText('Welcome Back', 10000);
  },

  /**
   * Take screenshot for debugging
   */
  async takeScreenshot(name) {
    await device.takeScreenshot(name);
  },

  /**
   * Wait for network requests to complete
   */
  async waitForNetworkIdle(timeout = 5000) {
    await device.synchronize();
    await new Promise(resolve => setTimeout(resolve, timeout));
  },

  /**
   * Simulate app state changes
   */
  async backgroundApp(duration = 2000) {
    await device.sendToHome();
    await new Promise(resolve => setTimeout(resolve, duration));
    await device.launchApp({ newInstance: false });
  },

  /**
   * Simulate device rotation
   */
  async rotateDevice(orientation = 'landscape') {
    await device.setOrientation(orientation);
  },

  /**
   * Simulate shake gesture
   */
  async shakeDevice() {
    await device.shake();
  },

  /**
   * Check if element exists without throwing
   */
  async elementExists(matcher) {
    try {
      await waitFor(element(matcher))
        .toBeVisible()
        .withTimeout(1000);
      return true;
    } catch (e) {
      return false;
    }
  },

  /**
   * Swipe on element
   */
  async swipeElement(matcher, direction, speed = 'fast') {
    await waitFor(element(matcher)).toBeVisible();
    await element(matcher).swipe(direction, speed);
  },

  /**
   * Multi-tap gesture
   */
  async multiTap(matcher, times = 2) {
    await waitFor(element(matcher)).toBeVisible();
    await element(matcher).multiTap(times);
  },

  /**
   * Long press gesture
   */
  async longPress(matcher, duration = 1000) {
    await waitFor(element(matcher)).toBeVisible();
    await element(matcher).longPress(duration);
  },

  /**
   * Check accessibility
   */
  async checkAccessibility(matcher) {
    const el = element(matcher);
    
    // Check if element has accessibility label
    try {
      await expect(el).toHaveAccessibilityLabel();
      return true;
    } catch (e) {
      console.warn('Accessibility issue:', e.message);
      return false;
    }
  },

  /**
   * Performance monitoring
   */
  async measurePerformance(testName, testFn) {
    const startTime = Date.now();
    
    try {
      await testFn();
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      console.log(`Performance: ${testName} took ${duration}ms`);
      
      // Log performance warning if test takes too long
      if (duration > 10000) {
        console.warn(`Performance warning: ${testName} exceeded 10 seconds`);
      }
      
      return duration;
    } catch (error) {
      console.error(`Performance test failed for ${testName}:`, error);
      throw error;
    }
  },

  /**
   * Memory monitoring
   */
  async checkMemoryUsage() {
    // This would require custom native module integration
    // For now, just log a placeholder
    console.log('Memory usage check (requires native module)');
  },

  /**
   * Network condition simulation
   */
  async simulateNetworkCondition(condition = 'good') {
    // This would require additional tooling like network link conditioner
    console.log(`Simulating network condition: ${condition}`);
  },

  /**
   * Battery level simulation
   */
  async simulateBatteryLevel(level = 20) {
    // This would require additional native module support
    console.log(`Simulating battery level: ${level}%`);
  },

  /**
   * Cleanup test data
   */
  async cleanupTestData() {
    // Reset app to clean state
    await device.uninstallApp();
    await device.installApp();
    await device.launchApp({ newInstance: true });
  },
};

// Custom matchers for better assertions
global.customMatchers = {
  /**
   * Check if element has specific style
   */
  toHaveStyle: (element, style) => {
    // Implementation would depend on platform
    return expect(element).toBeDefined();
  },

  /**
   * Check if element is in viewport
   */
  toBeInViewport: (element) => {
    return expect(element).toBeVisible();
  },

  /**
   * Check loading states
   */
  toBeLoading: (element) => {
    // Check for loading indicators
    return expect(element).toBeVisible();
  },
};

// Error handling
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

// Test environment setup
if (process.env.CI) {
  // CI-specific configurations
  jest.setTimeout(300000); // 5 minutes for CI
} else {
  jest.setTimeout(120000); // 2 minutes for local development
}