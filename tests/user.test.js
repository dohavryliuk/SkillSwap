const { User, UserRole, assertNonNegativeHours } = require('../src/models/User');
 
describe('User model (NFR-01)', () => {
  test('should_allow_zero_hours_when_balance_is_on_lower_boundary', () => {
    // Arrange
    const zeroBalance = 0;
    // Act
    const result = assertNonNegativeHours(zeroBalance, 'availableHours');
    // Assert
    expect(result).toBe(0);
  });
 
  test('should_throw_range_error_when_available_hours_is_negative', () => {
    // Arrange
    const negativeBalance = -1;
    // Act & Assert
    expect(() => assertNonNegativeHours(negativeBalance, 'availableHours')).toThrow(RangeError);
  });
 
  test('should_throw_range_error_when_reserved_hours_is_nan', () => {
    // Arrange
    const nanBalance = Number.NaN;
    // Act & Assert
    expect(() => assertNonNegativeHours(nanBalance, 'reservedHours')).toThrow(RangeError);
  });
 
  test('should_omit_password_hash_when_converting_user_to_public_dto', () => {
    // Arrange
    const user = new User({
      id: 10,
      name: 'Дарина Гаврилюк',
      email: 'daryna@skillswap.ua',
      passwordHash: 'secret_hash',
      availableHours: 2,
    });
    // Act
    const dto = user.toPublicDTO();
    // Assert
    expect(dto.passwordHash).toBeUndefined();
    expect(dto.role).toBe(UserRole.USER);
    expect(dto.availableHours).toBe(2);
  });
});
