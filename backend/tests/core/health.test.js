process.env.SUPABASE_URL = process.env.SUPABASE_URL || 'https://test.supabase.co';
process.env.SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'test-anon-key';
process.env.SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'test-service-key';

const request = require('supertest');
const app = require('../../src/server');
const compatibilityApp = require('../../server');

describe('GET /health', () => {
  test('returns a healthy status payload', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('healthy');
    expect(response.body).toHaveProperty('timestamp');
  });

  test('returns API metadata', async () => {
    const response = await request(app).get('/api');

    expect(response.status).toBe(200);
    expect(response.body.name).toMatch(/Creator Market API/);
  });

  test('compatibility entry point exports the same app and a start function', () => {
    expect(compatibilityApp).toBe(app);
    expect(typeof compatibilityApp.startServer).toBe('function');
  });
});
