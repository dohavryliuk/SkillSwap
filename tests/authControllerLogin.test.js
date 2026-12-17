const { createAuthController } = require('../src/controllers/authController');
const { AuthError } = require('../src/services/authService');
const { HTTP_STATUS, ERROR_CODES, MESSAGES } = require('../src/config/constants');

function createMockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('authController.login (US-002)', () => {
  const body = { email: 'User@SkillSwap.ua', password: 'Password1' };

  test('should_return_200_with_token_when_login_succeeds', async () => {
    const service = { loginUser: jest.fn().mockResolvedValue({ user: { id: 1 }, token: 't' }) };
    const res = createMockRes();
    await createAuthController(service).login({ body }, res);
    expect(service.loginUser).toHaveBeenCalledWith({ email: 'user@skillswap.ua', password: 'Password1' });
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
    expect(res.json).toHaveBeenCalledWith({ message: MESSAGES.LOGIN_SUCCESS, user: { id: 1 }, token: 't' });
  });

  test('should_return_400_when_payload_is_invalid', async () => {
    const service = { loginUser: jest.fn() };
    const res = createMockRes();
    await createAuthController(service).login({ body: {} }, res);
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.BAD_REQUEST);
    expect(service.loginUser).not.toHaveBeenCalled();
  });

  test('should_return_401_when_credentials_are_wrong', async () => {
    const err = new AuthError(MESSAGES.INVALID_CREDENTIALS, HTTP_STATUS.UNAUTHORIZED, ERROR_CODES.INVALID_CREDENTIALS);
    const service = { loginUser: jest.fn().mockRejectedValue(err) };
    const res = createMockRes();
    await createAuthController(service).login({ body }, res);
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.UNAUTHORIZED);
  });

  test('should_return_500_on_unexpected_error', async () => {
    const service = { loginUser: jest.fn().mockRejectedValue(new Error('db down')) };
    const res = createMockRes();
    await createAuthController(service).login({ body }, res);
    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.INTERNAL_SERVER_ERROR);
  });
});
