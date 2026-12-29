jest.mock('../../src/config/database', () => {
  const chain = {
    insert: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn(),
  };

  return {
    supabaseAdmin: {
      from: jest.fn(() => chain),
      __chain: chain,
    },
  };
});

const { supabaseAdmin } = require('../../src/config/database');
const userService = require('../../src/services/userService');

describe('userService', () => {
  beforeEach(() => {
    supabaseAdmin.__chain.single.mockReset();
    supabaseAdmin.from.mockClear();
  });

  test('sanitizeUser removes password hashes', () => {
    expect(userService.sanitizeUser({
      id: 'u1',
      email: 'a@example.com',
      password_hash: 'secret',
      role: 'creator',
    })).toEqual({
      id: 'u1',
      email: 'a@example.com',
      role: 'creator',
    });
  });

  test('generateTokens returns signed access and refresh tokens', () => {
    const tokens = userService.generateTokens({
      id: 'u1',
      email: 'a@example.com',
      role: 'creator',
    });

    expect(tokens.accessToken).toEqual(expect.any(String));
    expect(tokens.refreshToken).toEqual(expect.any(String));
    expect(tokens.accessToken.split('.')).toHaveLength(3);
  });

  test('authenticateUser rejects unknown emails', async () => {
    supabaseAdmin.__chain.single.mockResolvedValue({ data: null, error: { message: 'not found' } });

    await expect(userService.authenticateUser('missing@example.com', 'password123'))
      .rejects
      .toMatchObject({ code: 'INVALID_CREDENTIALS', status: 401 });
  });
});
