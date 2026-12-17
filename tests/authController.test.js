const { createAuthController } = require('../src/controllers/authController');
const { AuthError } = require('../src/services/authService');
const { HTTP_STATUS, ERROR_CODES, MESSAGES } = require('../src/config/constants');
 
function createMockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}
 
describe('authController (AI-generated & reviewed)', () => {
  test('should_return_201_and_success_message_when_registration_succeeds', async () => {
    // Arrange
    const mockService = {
      registerUser: jest.fn().mockResolvedValue({ user: { id: 1, availableHours: 2 }, token: 'jwt_token' }),
    };
    const controller = createAuthController(mockService);
    const req = { body: { name: 'Олена Коваленко', email: 'd@skillswap.ua', password: 'Password1' } };
    const res = createMockRes();
    // Act
    await controller.register(req, res);
    // Assert
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.CREATED);
    expect(res.json).toHaveBeenCalledWith({
      message: MESSAGES.REGISTRATION_SUCCESS,
      user: { id: 1, availableHours: 2 },
      token: 'jwt_token',
    });
  });
 
  test('should_return_400_and_skip_service_when_input_is_invalid', async () => {
    // Arrange
    const mockService = { registerUser: jest.fn() };
    const controller = createAuthController(mockService);
    const req = { body: { name: 'A', email: 'bad', password: '123' } };
    const res = createMockRes();
    // Act
    await controller.register(req, res);
    // Assert
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.BAD_REQUEST);
    expect(mockService.registerUser).not.toHaveBeenCalled();
  });
 
  test('should_return_auth_error_status_when_service_throws_auth_error', async () => {
    // Arrange
    const conflict = new AuthError(MESSAGES.EMAIL_EXISTS, HTTP_STATUS.CONFLICT, ERROR_CODES.EMAIL_EXISTS);
    const mockService = { registerUser: jest.fn().mockRejectedValue(conflict) };
    const controller = createAuthController(mockService);
    const req = { body: { name: 'Олена Коваленко', email: 'd@skillswap.ua', password: 'Password1' } };
    const res = createMockRes();
    // Act
    await controller.register(req, res);
    // Assert
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.CONFLICT);
    expect(res.json).toHaveBeenCalledWith({ code: ERROR_CODES.EMAIL_EXISTS, message: MESSAGES.EMAIL_EXISTS });
  });
 
  test('should_return_500_without_internal_details_when_unexpected_error_occurs', async () => {
    // Arrange
    const mockService = { registerUser: jest.fn().mockRejectedValue(new Error('SQL password leak')) };
    const controller = createAuthController(mockService);
    const req = { body: { name: 'Олена Коваленко', email: 'd@skillswap.ua', password: 'Password1' } };
    const res = createMockRes();
    // Act
    await controller.register(req, res);
    // Assert
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    expect(res.json).toHaveBeenCalledWith({ code: ERROR_CODES.INTERNAL_ERROR, message: MESSAGES.INTERNAL_ERROR });
  });
});
