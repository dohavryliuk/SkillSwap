const {
  isValidEmail,
  isValidPassword,
  validateRegistrationInput,
} = require('../src/utils/validation');
 
describe('validation (US-001)', () => {
  test('should_return_valid_result_when_registration_payload_meets_all_rules', () => {
    // Arrange
    const payload = {
      name: 'Олена Коваленко',
      email: 'olena@skillswap.ua',
      password: 'Password1',
    };
    // Act
    const result = validateRegistrationInput(payload);
    // Assert
    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual([]);
  });
 
  test('should_normalize_email_and_trim_spaces_when_input_has_extra_whitespace', () => {
    // Arrange
    const payload = {
      name: '  Дарина   Олександрівна  ',
      email: '  OLENA@SkillSwap.UA  ',
      password: 'Password1',
    };
    // Act
    const result = validateRegistrationInput(payload);
    // Assert
    expect(result.sanitizedData.name).toBe('Олена Петрівна');
    expect(result.sanitizedData.email).toBe('olena@skillswap.ua');
  });
 
  test('should_accept_cyrillic_letter_when_password_is_on_min_8_char_boundary', () => {
    // Arrange
    const boundaryPassword = 'Пароль12';
    // Act
    const result = isValidPassword(boundaryPassword);
    // Assert
    expect(result).toBe(true);
  });
 
  test('should_reject_name_when_length_is_below_minimum_boundary', () => {
    // Arrange
    const payload = { name: 'А', email: 'olena@skillswap.ua', password: 'Password1' };
    // Act
    const result = validateRegistrationInput(payload);
    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(1);
  });
 
  test('should_reject_name_when_length_exceeds_maximum_boundary', () => {
    // Arrange
    const payload = { name: 'А'.repeat(101), email: 'olena@skillswap.ua', password: 'Password1' };
    // Act
    const result = validateRegistrationInput(payload);
    // Assert
    expect(result.isValid).toBe(false);
  });
 
  test('should_return_false_when_email_has_no_at_symbol', () => {
    // Arrange
    const invalidEmail = 'olena.skillswap.ua';
    // Act
    const result = isValidEmail(invalidEmail);
    // Assert
    expect(result).toBe(false);
  });
 
  test('should_return_all_errors_when_payload_is_undefined', () => {
    // Arrange
    const payload = undefined;
    // Act
    const result = validateRegistrationInput(payload);
    // Assert
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(3);
  });
 
  test('should_throw_typeerror_when_payload_is_null', () => {
    // Arrange
    const payload = null;
    // Act & Assert
    expect(() => validateRegistrationInput(payload)).toThrow(TypeError);
  });
});
