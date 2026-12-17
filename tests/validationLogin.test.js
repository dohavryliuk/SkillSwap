const { validateLoginInput } = require('../src/utils/validation');

describe('validateLoginInput (US-002)', () => {
  test('should_accept_and_normalize_email_when_credentials_are_present', () => {
    const result = validateLoginInput({ email: '  User@SkillSwap.UA ', password: 'Password1' });
    expect(result.isValid).toBe(true);
    expect(result.sanitizedData).toEqual({ email: 'user@skillswap.ua', password: 'Password1' });
  });

  test('should_return_two_errors_when_email_and_password_are_missing', () => {
    const result = validateLoginInput({});
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(2);
  });

  test('should_reject_invalid_email_format', () => {
    const result = validateLoginInput({ email: 'not-an-email', password: 'x' });
    expect(result.isValid).toBe(false);
    expect(result.errors).toHaveLength(1);
  });
});
