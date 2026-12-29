const jwt = require('jsonwebtoken');

jest.mock('../../src/config/database', () => {
  const chain = {
    select: jest.fn().mockReturnThis(),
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
const { authenticateToken, requireRole } = require('../../src/middleware/auth');

function mockRes() {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
}

describe('auth middleware', () => {
  test('rejects requests without a bearer token', async () => {
    const req = { headers: {} };
    const res = mockRes();
    const next = jest.fn();

    await authenticateToken(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('attaches the user when the token and database lookup succeed', async () => {
    const token = jwt.sign({ userId: 'u1' }, process.env.JWT_SECRET);
    supabaseAdmin.__chain.single.mockResolvedValue({
      data: { id: 'u1', email: 'a@example.com', role: 'creator' },
      error: null,
    });

    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = mockRes();
    const next = jest.fn();

    await authenticateToken(req, res, next);

    expect(req.user).toMatchObject({ id: 'u1', role: 'creator' });
    expect(next).toHaveBeenCalled();
  });

  test('requireRole blocks users without the needed role', () => {
    const req = { user: { role: 'creator' } };
    const res = mockRes();
    const next = jest.fn();

    requireRole('admin')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
