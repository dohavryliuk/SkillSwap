const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
});

const ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  EMAIL_EXISTS: 'EMAIL_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  ACCOUNT_BLOCKED: 'ACCOUNT_BLOCKED',
  CONFIG_ERROR: 'CONFIG_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
});

const DB_UNIQUE_ERROR_CODES = Object.freeze(['23505', 'SQLITE_CONSTRAINT']);

const AUTH_CONFIG = Object.freeze({
  SALT_ROUNDS: 10,
  STARTING_BONUS_HOURS: 2,
  INITIAL_RESERVED_HOURS: 0,
  JWT_EXPIRES_IN: '24h',
  MIN_JWT_SECRET_LENGTH: 32,
  MIN_PASSWORD_LENGTH: 8,
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  DUMMY_PASSWORD_HASH: '$2b$10$YH7p6hswoX84I7NyhLTPAeRAIUd5Yb3Yfx8TE4qL4RK5ROPZqboZm',
});

const MESSAGES = Object.freeze({
  EMAIL_EXISTS: 'Користувач із таким email уже існує',
  CONFIG_ERROR: 'Серверна конфігурація JWT відсутня або некоректна',
  INTERNAL_ERROR: 'Внутрішня помилка сервера',
  INVALID_CREDENTIALS: 'Невірний email або пароль',
  ACCOUNT_BLOCKED: 'Обліковий запис заблоковано адміністратором',
  LOGIN_SUCCESS: 'Вхід виконано успішно.',
  REGISTRATION_SUCCESS: `Реєстрація успішна. Нараховано ${AUTH_CONFIG.STARTING_BONUS_HOURS} стартові години.`,
});

module.exports = { HTTP_STATUS, ERROR_CODES, DB_UNIQUE_ERROR_CODES, AUTH_CONFIG, MESSAGES };
