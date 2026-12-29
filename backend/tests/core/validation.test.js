const { schemas } = require('../../src/middleware/validation');

describe('validation schemas', () => {
  test('accepts a valid signup payload', () => {
    const { error } = schemas.signup.validate({
      email: 'creator@example.com',
      password: 'password123',
      role: 'creator',
      firstName: 'Ada',
    });
    expect(error).toBeUndefined();
  });

  test('rejects short passwords and unknown roles', () => {
    const shortPassword = schemas.signup.validate({
      email: 'creator@example.com',
      password: 'short',
      role: 'creator',
    });
    const badRole = schemas.signup.validate({
      email: 'creator@example.com',
      password: 'password123',
      role: 'admin',
    });

    expect(shortPassword.error).toBeDefined();
    expect(badRole.error).toBeDefined();
  });

  test('requires email and password on login', () => {
    const { error } = schemas.login.validate({ email: 'not-an-email' });
    expect(error).toBeDefined();
  });
});
