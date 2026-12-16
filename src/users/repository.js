import { getDatabasePool } from '../database/pool.js';

export async function insertUser(email, passwordHash, role = 'user') {
  try {
    const [result] = await getDatabasePool().execute(
      'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
      [email, passwordHash, role],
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

export async function listRegularUsers() {
  const [users] = await getDatabasePool().execute(
    'SELECT id, email, is_blocked AS isBlocked FROM users WHERE role = ? ORDER BY email',
    ['user'],
  );

  return users.map(({ id, email, isBlocked }) => ({ id, email, isBlocked: Boolean(isBlocked) }));
}

export async function blockRegularUser(id) {
  const connection = await getDatabasePool().getConnection();

  try {
    await connection.beginTransaction();
    const [[user]] = await connection.execute(
      'SELECT id, email FROM users WHERE id = ? AND role = ? FOR UPDATE',
      [id, 'user'],
    );

    if (!user) {
      await connection.commit();
      return null;
    }

    await connection.execute('UPDATE users SET is_blocked = TRUE WHERE id = ?', [id]);
    await connection.execute('DELETE FROM user_sessions WHERE user_id = ?', [id]);
    await connection.commit();

    return { id: user.id, email: user.email, isBlocked: true };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
