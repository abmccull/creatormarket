module.exports = {
  testRunner: 'jest',
  runnerConfig: {
    testEnvironment: 'node',
    testTimeout: 120000,
    setupFilesAfterEnv: ['<rootDir>/e2e/detox/setup.js'],
    reporters: [
      'default',
      ['jest-junit', {
        outputDirectory: 'e2e/detox/reports',
        outputName: 'junit.xml',
      }],
    ],
    verbose: true,
  },
  testMatch: ['<rootDir>/e2e/detox/specs/**/*.test.js'],
  maxConcurrency: 1,
  bail: 0,
  globalSetup: '<rootDir>/e2e/detox/globalSetup.js',
  globalTeardown: '<rootDir>/e2e/detox/globalTeardown.js',
};