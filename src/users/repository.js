import { getDatabasePool } from '../database/pool.js';

export async function insertUser(email, passwordHash) {
  try {
    const [result] = await getDatabasePool().execute(
      'INSERT INTO users (email, password_hash) VALUES (?, ?)',
      [email, passwordHash],
    );

    return result.insertId;
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return null;
    }

    throw error;
  }
}

export async function findUserCredentialsByEmail(email) {
  const [users] = await getDatabasePool().execute(
    'SELECT id, email, password_hash AS passwordHash, role, is_blocked AS isBlocked FROM users WHERE email = ?',
    [email],
  );

  return users[0] ?? null;
}
