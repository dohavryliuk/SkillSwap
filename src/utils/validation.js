const { AUTH_CONFIG } = require('../config/constants');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LETTER_REGEX = /[A-Za-zА-Яа-яІіЇїЄєҐґ]/;
const DIGIT_REGEX = /\d/;

function sanitizeText(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function isValidEmail(email) {
  return EMAIL_REGEX.test(normalizeEmail(email));
}

function isValidPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= AUTH_CONFIG.MIN_PASSWORD_LENGTH &&
    LETTER_REGEX.test(password) &&
    DIGIT_REGEX.test(password)
  );
}

function sanitizeRegistrationPayload(payload = {}) {
  return {
    name: sanitizeText(payload.name),
    email: normalizeEmail(payload.email),
    password: typeof payload.password === 'string' ? payload.password : '',
  };
}

const REGISTRATION_RULES = Object.freeze([
  {
    check: ({ name }) =>
      name.length >= AUTH_CONFIG.MIN_NAME_LENGTH && name.length <= AUTH_CONFIG.MAX_NAME_LENGTH,
    message: `Ім'я має містити від ${AUTH_CONFIG.MIN_NAME_LENGTH} до ${AUTH_CONFIG.MAX_NAME_LENGTH} символів`,
  },
  {
    check: ({ email }) => EMAIL_REGEX.test(email),
    message: 'Вкажіть коректну адресу електронної пошти',
  },
  {
    check: ({ password }) => isValidPassword(password),
    message: `Пароль має містити щонайменше ${AUTH_CONFIG.MIN_PASSWORD_LENGTH} символів, літеру та цифру`,
  },
]);

function validateRegistrationInput(payload = {}, rules = REGISTRATION_RULES) {
  const sanitizedData = sanitizeRegistrationPayload(payload);
  const errors = rules.filter((rule) => !rule.check(sanitizedData)).map((rule) => rule.message);

  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData,
  };
}

function sanitizeLoginPayload(payload = {}) {
  return {
    email: normalizeEmail(payload.email),
    password: typeof payload.password === 'string' ? payload.password : '',
  };
}

const LOGIN_RULES = Object.freeze([
  {
    check: ({ email }) => EMAIL_REGEX.test(email),
    message: 'Вкажіть коректну адресу електронної пошти',
  },
  {
    check: ({ password }) => password.length > 0,
    message: 'Вкажіть пароль',
  },
]);

function validateLoginInput(payload = {}, rules = LOGIN_RULES) {
  const sanitizedData = sanitizeLoginPayload(payload);
  const errors = rules.filter((rule) => !rule.check(sanitizedData)).map((rule) => rule.message);

  return { isValid: errors.length === 0, errors, sanitizedData };
}

module.exports = {
  validateLoginInput,
  sanitizeLoginPayload,
  LOGIN_RULES,
  sanitizeText,
  normalizeEmail,
  isValidEmail,
  isValidPassword,
  sanitizeRegistrationPayload,
  REGISTRATION_RULES,
  validateRegistrationInput,
};
