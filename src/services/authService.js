const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, UserRole, TransactionType } = require('../models/User');
const { HTTP_STATUS, ERROR_CODES, AUTH_CONFIG, MESSAGES } = require('../config/constants');

class AuthError extends Error {
  constructor(message, statusCode, code) {
    super(message);
    this.name = 'AuthError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

function createDuplicateEmailError() {
  return new AuthError(MESSAGES.EMAIL_EXISTS, HTTP_STATUS.CONFLICT, ERROR_CODES.EMAIL_EXISTS);
}

function createInvalidCredentialsError() {
  return new AuthError(
    MESSAGES.INVALID_CREDENTIALS,
    HTTP_STATUS.UNAUTHORIZED,
    ERROR_CODES.INVALID_CREDENTIALS,
  );
}

function createAccountBlockedError() {
  return new AuthError(
    MESSAGES.ACCOUNT_BLOCKED,
    HTTP_STATUS.FORBIDDEN,
    ERROR_CODES.ACCOUNT_BLOCKED,
  );
}

function assertLoginAllowed(record, passwordMatches) {
  if (!record || !passwordMatches) {
    throw createInvalidCredentialsError();
  }
  if (record.isBlocked) {
    throw createAccountBlockedError();
  }
}

function getJwtSecret(env = process.env) {
  const secret = env.JWT_SECRET;
  if (!secret || secret.trim().length < AUTH_CONFIG.MIN_JWT_SECRET_LENGTH) {
    throw new AuthError(
      MESSAGES.CONFIG_ERROR,
      HTTP_STATUS.INTERNAL_SERVER_ERROR,
      ERROR_CODES.CONFIG_ERROR,
    );
  }
  return secret;
}

function createDefaultPasswordHasher(saltRounds = AUTH_CONFIG.SALT_ROUNDS) {
  return {
    hash: (plain) => bcrypt.hash(plain, saltRounds),
    compare: (plain, hash) => bcrypt.compare(plain, hash),
  };
}

function createDefaultTokenService(secretProvider = getJwtSecret) {
  return {
    sign: (payload) =>
      jwt.sign(payload, secretProvider(), { expiresIn: AUTH_CONFIG.JWT_EXPIRES_IN }),
  };
}

async function ensureEmailAvailable(userRepository, email) {
  const existingUser = await userRepository.findByEmail(email);
  if (existingUser) {
    throw createDuplicateEmailError();
  }
}

function buildNewUserPayload({ name, email, passwordHash }) {
  return {
    name,
    email,
    passwordHash,
    role: UserRole.USER,
    availableHours: AUTH_CONFIG.STARTING_BONUS_HOURS,
    reservedHours: AUTH_CONFIG.INITIAL_RESERVED_HOURS,
    bonusTransaction: {
      fromUserId: null,
      sessionId: null,
      amountHours: AUTH_CONFIG.STARTING_BONUS_HOURS,
      type: TransactionType.BONUS,
    },
  };
}

async function persistUserWithBonus(userRepository, payload) {
  try {
    return await userRepository.createUserWithBonus(payload);
  } catch (err) {
    if (err && err.code === ERROR_CODES.EMAIL_EXISTS) {
      throw createDuplicateEmailError();
    }
    throw err;
  }
}

function createAuthService(
  userRepository,
  {
    passwordHasher = createDefaultPasswordHasher(),
    tokenService = createDefaultTokenService(),
  } = {},
) {
  async function registerUser({ name, email, password }) {
    await ensureEmailAvailable(userRepository, email);
    const passwordHash = await passwordHasher.hash(password);
    const payload = buildNewUserPayload({ name, email, passwordHash });
    const createdRecord = await persistUserWithBonus(userRepository, payload);
    const user = new User(createdRecord);
    const token = tokenService.sign({ sub: user.id, role: user.role });
    return { user: user.toPublicDTO(), token };
  }

  async function loginUser({ email, password }) {
    const record = await userRepository.findCredentialsByEmail(email);
    // Compare against a dummy hash for unknown emails so response time does not reveal
    // whether the account exists (user enumeration protection).
    const hashToCheck = record ? record.passwordHash : AUTH_CONFIG.DUMMY_PASSWORD_HASH;
    const passwordMatches = await passwordHasher.compare(password, hashToCheck);
    assertLoginAllowed(record, passwordMatches);
    const user = new User(record);
    const token = tokenService.sign({ sub: user.id, role: user.role });
    return { user: user.toPublicDTO(), token };
  }

  return { registerUser, loginUser };
}

module.exports = {
  createAuthService,
  AuthError,
  getJwtSecret,
  createDuplicateEmailError,
  ensureEmailAvailable,
  buildNewUserPayload,
  persistUserWithBonus,
};
