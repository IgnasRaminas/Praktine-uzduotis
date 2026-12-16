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
