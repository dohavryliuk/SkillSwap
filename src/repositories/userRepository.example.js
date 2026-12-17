const { DB_UNIQUE_ERROR_CODES, ERROR_CODES } = require('../config/constants');

const INSERT_USER_SQL = `INSERT INTO users (name, email, password_hash, role, available_hours, reserved_hours)
  VALUES ($1, $2, $3, $4, $5, $6)
  RETURNING id, name, email, password_hash AS "passwordHash", role,
            available_hours AS "availableHours", reserved_hours AS "reservedHours",
            rating, is_blocked AS "isBlocked", created_at AS "createdAt"`;

const INSERT_BONUS_TX_SQL = `INSERT INTO hour_transactions (from_user_id, to_user_id, session_id, amount_hours, type)
  VALUES ($1, $2, $3, $4, $5)`;

const SELECT_CREDENTIALS_SQL = `SELECT id, name, email, password_hash AS "passwordHash", role,
  available_hours AS "availableHours", reserved_hours AS "reservedHours",
  rating, is_blocked AS "isBlocked", created_at AS "createdAt"
  FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1`;

function mapDbError(err) {
  if (err && DB_UNIQUE_ERROR_CODES.includes(err.code)) {
    const conflict = new Error('Unique email constraint violated');
    conflict.code = ERROR_CODES.EMAIL_EXISTS;
    return conflict;
  }
  return err;
}

async function insertUser(client, data) {
  const { rows } = await client.query(INSERT_USER_SQL, [
    data.name,
    data.email,
    data.passwordHash,
    data.role,
    data.availableHours,
    data.reservedHours,
  ]);
  return rows[0];
}

async function insertBonusTransaction(client, userId, tx) {
  await client.query(INSERT_BONUS_TX_SQL, [
    tx.fromUserId,
    userId,
    tx.sessionId,
    tx.amountHours,
    tx.type,
  ]);
}

function createPgUserRepository(pool) {
  async function findByEmail(email) {
    const { rows } = await pool.query(
      'SELECT id, email FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email],
    );
    return rows[0] || null;
  }

  async function findCredentialsByEmail(email) {
    const { rows } = await pool.query(SELECT_CREDENTIALS_SQL, [email]);
    return rows[0] || null;
  }

  async function createUserWithBonus(data) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const user = await insertUser(client, data);
      await insertBonusTransaction(client, user.id, data.bonusTransaction);
      await client.query('COMMIT');
      return user;
    } catch (err) {
      await client.query('ROLLBACK');
      throw mapDbError(err);
    } finally {
      client.release();
    }
  }

  return { findByEmail, findCredentialsByEmail, createUserWithBonus };
}

module.exports = { createPgUserRepository, mapDbError };
