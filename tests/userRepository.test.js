const { mapDbError } = require('../src/repositories/userRepository.example');
const { ERROR_CODES } = require('../src/config/constants');
 
describe('userRepository.mapDbError (AI-generated & reviewed)', () => {
  test('should_map_postgres_unique_violation_code_to_email_exists', () => {
    // Arrange
    const pgError = Object.assign(new Error('duplicate key'), { code: '23505' });
    // Act
    const mapped = mapDbError(pgError);
    // Assert
    expect(mapped.code).toBe(ERROR_CODES.EMAIL_EXISTS);
  });
 
  test('should_map_sqlite_constraint_code_to_email_exists', () => {
    // Arrange
    const sqliteError = Object.assign(new Error('UNIQUE failed'), { code: 'SQLITE_CONSTRAINT' });
    // Act
    const mapped = mapDbError(sqliteError);
    // Assert
    expect(mapped.code).toBe(ERROR_CODES.EMAIL_EXISTS);
  });
 
  test('should_return_original_error_when_code_is_unrelated', () => {
    // Arrange
    const unknown = Object.assign(new Error('connection reset'), { code: 'ECONNRESET' });
    // Act
    const mapped = mapDbError(unknown);
    // Assert
    expect(mapped).toBe(unknown);
  });
});
