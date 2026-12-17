const { validateRegistrationInput, validateLoginInput } = require('../utils/validation');
const { AuthError } = require('../services/authService');
const { HTTP_STATUS, ERROR_CODES, MESSAGES } = require('../config/constants');

function handleAuthError(res, err) {
  if (err instanceof AuthError) {
    return res.status(err.statusCode).json({ code: err.code, message: err.message });
  }
  return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
    code: ERROR_CODES.INTERNAL_ERROR,
    message: MESSAGES.INTERNAL_ERROR,
  });
}

function respondValidationError(res, errors) {
  return res.status(HTTP_STATUS.BAD_REQUEST).json({
    code: ERROR_CODES.VALIDATION_ERROR,
    errors,
  });
}

function createAuthHandler({ validate, action, successStatus, successMessage }) {
  return async function handler(req, res) {
    const { isValid, errors, sanitizedData } = validate(req.body);
    if (!isValid) {
      return respondValidationError(res, errors);
    }

    try {
      const result = await action(sanitizedData);
      return res.status(successStatus).json({ message: successMessage, ...result });
    } catch (err) {
      return handleAuthError(res, err);
    }
  };
}

function createAuthController(authService) {
  const register = createAuthHandler({
    validate: validateRegistrationInput,
    action: (data) => authService.registerUser(data),
    successStatus: HTTP_STATUS.CREATED,
    successMessage: MESSAGES.REGISTRATION_SUCCESS,
  });

  const login = createAuthHandler({
    validate: validateLoginInput,
    action: (data) => authService.loginUser(data),
    successStatus: HTTP_STATUS.OK,
    successMessage: MESSAGES.LOGIN_SUCCESS,
  });

  return { register, login };
}

module.exports = {
  createAuthController,
  handleAuthError,
  handleRegisterError: handleAuthError,
};
