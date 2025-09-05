/**
 * k6 API Load Testing Suite
 * Tests the Creator Market backend API under various load conditions
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend, Counter } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const authTrend = new Trend('auth_duration');
const apiResponseTrend = new Trend('api_response_duration');
const errorCounter = new Counter('error_count');

// Test configuration
export const options = {
  stages: [
    // Ramp up
    { duration: '2m', target: 20 },
    // Stay at 20 users
    { duration: '5m', target: 20 },
    // Ramp up to 50 users
    { duration: '2m', target: 50 },
    // Stay at 50 users
    { duration: '5m', target: 50 },
    // Ramp up to 100 users
    { duration: '2m', target: 100 },
    // Stay at 100 users
    { duration: '5m', target: 100 },
    // Ramp down
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    // API response time should be below 500ms for 95% of requests
    http_req_duration: ['p(95)<500'],
    // Error rate should be below 1%
    errors: ['rate<0.01'],
    // Authentication should complete within 1 second
    auth_duration: ['p(95)<1000'],
    // API responses should be fast
    api_response_duration: ['p(90)<300', 'p(95)<500'],
  },
};

// Test data
const BASE_URL = __ENV.API_URL || 'http://localhost:3001';
const TEST_USERS = [
  { email: 'creator1@test.com', password: 'TestPassword123!', type: 'creator' },
  { email: 'creator2@test.com', password: 'TestPassword123!', type: 'creator' },
  { email: 'brand1@test.com', password: 'TestPassword123!', type: 'brand' },
  { email: 'brand2@test.com', password: 'TestPassword123!', type: 'brand' },
];

// Test scenarios
export default function () {
  const user = TEST_USERS[Math.floor(Math.random() * TEST_USERS.length)];
  
  // Test authentication
  const authToken = authenticate(user);
  
  if (authToken) {
    // Test API endpoints based on user type
    if (user.type === 'creator') {
      testCreatorWorkflow(authToken);
    } else {
      testBrandWorkflow(authToken);
    }
  }
  
  sleep(1);
}

function authenticate(user) {
  const authStart = new Date().getTime();
  
  const loginResponse = http.post(`${BASE_URL}/api/auth/login`, {
    email: user.email,
    password: user.password,
  }, {
    headers: { 'Content-Type': 'application/json' },
    tags: { endpoint: 'auth_login' },
  });
  
  const authEnd = new Date().getTime();
  authTrend.add(authEnd - authStart);
  
  const loginSuccess = check(loginResponse, {
    'login status is 200': (r) => r.status === 200,
    'login response has token': (r) => r.json('token') !== undefined,
    'login response time < 1s': (r) => r.timings.duration < 1000,
  });
  
  if (!loginSuccess) {
    errorRate.add(1);
    errorCounter.add(1);
    return null;
  }
  
  return loginResponse.json('token');
}

function testCreatorWorkflow(token) {
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
  
  // Test getting matches
  testGetMatches(headers);
  
  // Test profile retrieval
  testGetProfile(headers);
  
  // Test updating profile
  testUpdateProfile(headers);
  
  // Test getting conversations
  testGetConversations(headers);
}

function testBrandWorkflow(token) {
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
  
  // Test getting creators
  testGetCreators(headers);
  
  // Test profile retrieval
  testGetProfile(headers);
  
  // Test creating campaigns (if implemented)
  testCreateCampaign(headers);
  
  // Test getting conversations
  testGetConversations(headers);
}

function testGetMatches(headers) {
  const start = new Date().getTime();
  
  const response = http.get(`${BASE_URL}/api/matches`, {
    headers,
    tags: { endpoint: 'get_matches' },
  });
  
  const end = new Date().getTime();
  apiResponseTrend.add(end - start);
  
  const success = check(response, {
    'get matches status is 200': (r) => r.status === 200,
    'get matches has data': (r) => r.json('data') !== undefined,
    'get matches response time < 300ms': (r) => r.timings.duration < 300,
  });
  
  if (!success) {
    errorRate.add(1);
    errorCounter.add(1);
  }
}

function testGetProfile(headers) {
  const start = new Date().getTime();
  
  const response = http.get(`${BASE_URL}/api/user/profile`, {
    headers,
    tags: { endpoint: 'get_profile' },
  });
  
  const end = new Date().getTime();
  apiResponseTrend.add(end - start);
  
  const success = check(response, {
    'get profile status is 200': (r) => r.status === 200,
    'get profile has user data': (r) => r.json('user') !== undefined,
    'get profile response time < 200ms': (r) => r.timings.duration < 200,
  });
  
  if (!success) {
    errorRate.add(1);
    errorCounter.add(1);
  }
}

function testUpdateProfile(headers) {
  const start = new Date().getTime();
  
  const response = http.put(`${BASE_URL}/api/user/profile`, {
    bio: `Updated bio at ${new Date().toISOString()}`,
  }, {
    headers,
    tags: { endpoint: 'update_profile' },
  });
  
  const end = new Date().getTime();
  apiResponseTrend.add(end - start);
  
  const success = check(response, {
    'update profile status is 200': (r) => r.status === 200,
    'update profile response time < 500ms': (r) => r.timings.duration < 500,
  });
  
  if (!success) {
    errorRate.add(1);
    errorCounter.add(1);
  }
}

function testGetConversations(headers) {
  const start = new Date().getTime();
  
  const response = http.get(`${BASE_URL}/api/chat/conversations`, {
    headers,
    tags: { endpoint: 'get_conversations' },
  });
  
  const end = new Date().getTime();
  apiResponseTrend.add(end - start);
  
  const success = check(response, {
    'get conversations status is 200': (r) => r.status === 200,
    'get conversations response time < 300ms': (r) => r.timings.duration < 300,
  });
  
  if (!success) {
    errorRate.add(1);
    errorCounter.add(1);
  }
}

function testGetCreators(headers) {
  const start = new Date().getTime();
  
  const response = http.get(`${BASE_URL}/api/creators?page=1&limit=20`, {
    headers,
    tags: { endpoint: 'get_creators' },
  });
  
  const end = new Date().getTime();
  apiResponseTrend.add(end - start);
  
  const success = check(response, {
    'get creators status is 200': (r) => r.status === 200,
    'get creators has data': (r) => r.json('data') !== undefined,
    'get creators response time < 400ms': (r) => r.timings.duration < 400,
  });
  
  if (!success) {
    errorRate.add(1);
    errorCounter.add(1);
  }
}

function testCreateCampaign(headers) {
  const start = new Date().getTime();
  
  const campaignData = {
    title: `Test Campaign ${Date.now()}`,
    description: 'A test campaign for load testing',
    budget: 5000,
    targetAudience: {
      ageRange: { min: 18, max: 35 },
      interests: ['tech', 'lifestyle'],
    },
    platforms: ['instagram', 'tiktok'],
  };
  
  const response = http.post(`${BASE_URL}/api/campaigns`, campaignData, {
    headers,
    tags: { endpoint: 'create_campaign' },
  });
  
  const end = new Date().getTime();
  apiResponseTrend.add(end - start);
  
  const success = check(response, {
    'create campaign status is 201': (r) => r.status === 201,
    'create campaign response time < 800ms': (r) => r.timings.duration < 800,
  });
  
  if (!success) {
    errorRate.add(1);
    errorCounter.add(1);
  }
}

// Stress test scenario
export function stressTest() {
  const user = TEST_USERS[Math.floor(Math.random() * TEST_USERS.length)];
  
  // Rapid fire requests
  for (let i = 0; i < 5; i++) {
    const authToken = authenticate(user);
    if (authToken) {
      const headers = {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json',
      };
      testGetProfile(headers);
    }
    sleep(0.1); // Very short sleep
  }
}

// Spike test scenario
export function spikeTest() {
  const user = TEST_USERS[Math.floor(Math.random() * TEST_USERS.length)];
  const authToken = authenticate(user);
  
  if (authToken) {
    const headers = {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    };
    
    // Simulate sudden spike in API calls
    const requests = [];
    for (let i = 0; i < 10; i++) {
      requests.push(
        http.asyncRequest('GET', `${BASE_URL}/api/user/profile`, null, { headers })
      );
    }
    
    // Wait for all requests to complete
    const responses = http.batch(requests);
    
    responses.forEach((response, index) => {
      check(response, {
        [`spike test request ${index} status is 200`]: (r) => r.status === 200,
        [`spike test request ${index} response time < 1s`]: (r) => r.timings.duration < 1000,
      });
    });
  }
}

// Configuration for different test scenarios
export const scenarios = {
  normal_load: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '1m', target: 10 },
      { duration: '3m', target: 10 },
      { duration: '1m', target: 0 },
    ],
    gracefulRampDown: '30s',
  },
  stress_test: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '2m', target: 50 },
      { duration: '5m', target: 50 },
      { duration: '2m', target: 100 },
      { duration: '5m', target: 100 },
      { duration: '2m', target: 0 },
    ],
    gracefulRampDown: '30s',
    exec: 'stressTest',
  },
  spike_test: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '10s', target: 100 },
      { duration: '1m', target: 100 },
      { duration: '10s', target: 1400 },
      { duration: '3m', target: 1400 },
      { duration: '10s', target: 100 },
      { duration: '3m', target: 100 },
      { duration: '10s', target: 0 },
    ],
    gracefulRampDown: '30s',
    exec: 'spikeTest',
  },
};