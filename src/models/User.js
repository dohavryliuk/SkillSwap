const UserRole = Object.freeze({
  USER: 'USER',
  ADMIN: 'ADMIN',
});

const TransactionType = Object.freeze({
  BONUS: 'BONUS',
  RESERVE: 'RESERVE',
  TRANSFER: 'TRANSFER',
  REFUND: 'REFUND',
  ADMIN_ADJUSTMENT: 'ADMIN_ADJUSTMENT',
});

function assertNonNegativeHours(value, fieldName) {
  if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
    throw new RangeError(`Поле ${fieldName} не може бути від'ємним`);
  }
  return value;
}

class User {
  constructor({
    id,
    name,
    email,
    passwordHash,
    role = UserRole.USER,
    availableHours = 0,
    reservedHours = 0,
    rating = 0.0,
    isBlocked = false,
    createdAt = new Date(),
  }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.role = role;
    this.availableHours = assertNonNegativeHours(availableHours, 'availableHours');
    this.reservedHours = assertNonNegativeHours(reservedHours, 'reservedHours');
    this.rating = rating;
    this.isBlocked = isBlocked;
    this.createdAt = createdAt;
  }

  getAvailableBalance() {
    return this.availableHours;
  }

  toPublicDTO() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      availableHours: this.availableHours,
      reservedHours: this.reservedHours,
      rating: this.rating,
      isBlocked: this.isBlocked,
      createdAt: this.createdAt,
    };
  }
}

module.exports = { User, UserRole, TransactionType, assertNonNegativeHours };
