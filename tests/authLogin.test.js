const { createAuthService, AuthError } = require('../src/services/authService');
const { createPgUserRepository } = require('../src/repositories/userRepository.example');
const { ERROR_CODES, HTTP_STATUS, AUTH_CONFIG } = require('../src/config/constants');

describe('authService.loginUser (US-002)', () => {
  const record = {
    id: 7,
    name: 'Test User',
    email: 'user@skillswap.ua',
    passwordHash: 'stored_hash',
    role: 'USER',
    availableHours: 2,
    reservedHours: 0,
    rating: 0,
    isBlocked: false,
    createdAt: new Date('2026-12-17T10:00:00Z'),
  };

  function buildService(found = record, matches = true) {
    const userRepository = { findCredentialsByEmail: jest.fn().mockResolvedValue(found) };
    const passwordHasher = { compare: jest.fn().mockResolvedValue(matches) };
    const tokenService = { sign: jest.fn().mockReturnValue('jwt_token') };
    return { service: createAuthService(userRepository, { passwordHasher, tokenService }), passwordHasher, tokenService };
  }

  test('should_return_public_user_and_token_when_credentials_are_valid', async () => {
    const { service, tokenService } = buildService();
    const result = await service.loginUser({ email: record.email, password: 'Password1' });
    expect(result.token).toBe('jwt_token');
    expect(result.user.id).toBe(7);
    expect(result.user.passwordHash).toBeUndefined();
    expect(tokenService.sign).toHaveBeenCalledWith({ sub: 7, role: 'USER' });
  });

  test('should_throw_401_when_user_is_not_found', async () => {
    const { service } = buildService(null);
    await expect(service.loginUser({ email: 'x@y.ua', password: 'Password1' })).rejects.toMatchObject({
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      code: ERROR_CODES.INVALID_CREDENTIALS,
    });
  });

  test('should_compare_against_dummy_hash_when_user_is_not_found', async () => {
    const { service, passwordHasher } = buildService(null);
    await expect(service.loginUser({ email: 'x@y.ua', password: 'Password1' })).rejects.toBeInstanceOf(AuthError);
    expect(passwordHasher.compare).toHaveBeenCalledWith('Password1', AUTH_CONFIG.DUMMY_PASSWORD_HASH);
  });

  test('should_throw_403_when_account_is_blocked', async () => {
    const { service } = buildService({ ...record, isBlocked: true });
    await expect(service.loginUser({ email: record.email, password: 'Password1' })).rejects.toMatchObject({
      statusCode: HTTP_STATUS.FORBIDDEN,
      code: ERROR_CODES.ACCOUNT_BLOCKED,
    });
  });

  test('should_throw_401_when_password_does_not_match', async () => {
    const { service } = buildService(record, false);
    await expect(service.loginUser({ email: record.email, password: 'Wrong123' })).rejects.toBeInstanceOf(AuthError);
  });
});

describe('createPgUserRepository.findCredentialsByEmail', () => {
  test('should_return_first_row_or_null', async () => {
    const pool = { query: jest.fn().mockResolvedValueOnce({ rows: [{ id: 1 }] }).mockResolvedValueOnce({ rows: [] }) };
    const repo = createPgUserRepository(pool);
    await expect(repo.findCredentialsByEmail('a@b.ua')).resolves.toEqual({ id: 1 });
    await expect(repo.findCredentialsByEmail('c@d.ua')).resolves.toBeNull();
  });
});
