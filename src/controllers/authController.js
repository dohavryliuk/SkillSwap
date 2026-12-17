const { validateRegistrationInput, validateLoginInput } = require('../utils/validation');
const { AuthError } = require('../services/authService');
const { HTTP_STATUS, ERROR_CODES, MESSAGES } = require('../config/constants');

function handleRegisterError(res, err) {
  if (err instanceof AuthError) {
    return res.status(err.statusCode).json({ code: err.code, message: err.message });
  }
  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    code: ERROR_CODES.INTERNAL_ERROR,
    message: MESSAGES.INTERNAL_ERROR,
  });
}

function createAuthController(authService) {
  async function register(req, res) {
    const { isValid, errors, sanitizedData } = validateRegistrationInput(req.body);
    if (!isValid) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        code: ERROR_CODES.VALIDATION_ERROR,
        errors,
      });
    }

    try {
      const result = await authService.registerUser(sanitizedData);
      return res.status(HTTP_STATUS.CREATED).json({
        message: MESSAGES.REGISTRATION_SUCCESS,
        ...result,
      });
    } catch (err) {
      return handleRegisterError(res, err);
    }
  }

  async function login(req, res) {
    const { isValid, errors, sanitizedData } = validateLoginInput(req.body);
    if (!isValid) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        code: ERROR_CODES.VALIDATION_ERROR,
        errors,
      });
    }

    try {
      const result = await authService.loginUser(sanitizedData);
      return res.status(HTTP_STATUS.OK).json({
        message: MESSAGES.LOGIN_SUCCESS,
        ...result,
      });
    } catch (err) {
      return handleRegisterError(res, err);
    }
  }

  return { register, login };
}

module.exports = { createAuthController, handleRegisterError };
