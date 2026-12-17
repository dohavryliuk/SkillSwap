const { createAuthService, AuthError, getJwtSecret } = require('../src/services/authService');
const { ERROR_CODES, HTTP_STATUS, AUTH_CONFIG } = require('../src/config/constants');
 
describe('authService (US-001)', () => {
  const validInput = {
    name: 'Дарина Гаврилюк',
    email: 'daryna@skillswap.ua',
    password: 'Password1',
  };
 
  function buildMocks() {
    return {
      userRepository: {
        findByEmail: jest.fn().mockResolvedValue(null),
        createUserWithBonus: jest.fn().mockImplementation(async (data) => ({
          id: 1,
          ...data,
          rating: 0.0,
          isBlocked: false,
          createdAt: new Date('2026-12-17T10:00:00Z'),
        })),
      },
      passwordHasher: { hash: jest.fn().mockResolvedValue('hashed_password') },
      tokenService: { sign: jest.fn().mockReturnValue('mock_jwt_token') },
    };
  }
 
  test('should_create_user_with_bonus_and_hide_password_hash_when_data_is_valid', async () => {
    // Arrange
    const { userRepository, passwordHasher, tokenService } = buildMocks();
    const authService = createAuthService(userRepository, { passwordHasher, tokenService });
    // Act
    const result = await authService.registerUser(validInput);
    // Assert
    expect(result.token).toBe('mock_jwt_token');
    expect(result.user.availableHours).toBe(AUTH_CONFIG.STARTING_BONUS_HOURS);
    expect(result.user.passwordHash).toBeUndefined();
    expect(userRepository.createUserWithBonus).toHaveBeenCalledWith(
      expect.objectContaining({
        bonusTransaction: expect.objectContaining({
          amountHours: AUTH_CONFIG.STARTING_BONUS_HOURS,
          type: 'BONUS',
        }),
      })
    );
  });
 
  test('should_throw_conflict_auth_error_when_email_already_exists', async () => {
    // Arrange
    const { userRepository, passwordHasher, tokenService } = buildMocks();
    userRepository.findByEmail.mockResolvedValue({ id: 7, email: validInput.email });
    const authService = createAuthService(userRepository, { passwordHasher, tokenService });
    // Act & Assert
    await expect(authService.registerUser(validInput)).rejects.toMatchObject({
      name: 'AuthError',
      statusCode: HTTP_STATUS.CONFLICT,
      code: ERROR_CODES.EMAIL_EXISTS,
    });
    expect(passwordHasher.hash).not.toHaveBeenCalled();
  });
 
  test('should_map_race_condition_conflict_when_repository_throws_email_exists_code', async () => {
    // Arrange
    const { userRepository, passwordHasher, tokenService } = buildMocks();
    const dbConflict = new Error('Unique email constraint violated');
    dbConflict.code = ERROR_CODES.EMAIL_EXISTS;
    userRepository.createUserWithBonus.mockRejectedValue(dbConflict);
    const authService = createAuthService(userRepository, { passwordHasher, tokenService });
    // Act & Assert
    await expect(authService.registerUser(validInput)).rejects.toMatchObject({
      statusCode: HTTP_STATUS.CONFLICT,
      code: ERROR_CODES.EMAIL_EXISTS,
    });
  });
 
  test('should_throw_config_error_when_jwt_secret_is_too_short', () => {
    // Arrange
    const invalidEnv = { JWT_SECRET: 'too_short_secret' };
    let caughtError = null;
    // Act
    try { getJwtSecret(invalidEnv); } catch (err) { caughtError = err; }
    // Assert
    expect(caughtError).toBeInstanceOf(AuthError);
    expect(caughtError.statusCode).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    expect(caughtError.code).toBe(ERROR_CODES.CONFIG_ERROR);
  });
});
