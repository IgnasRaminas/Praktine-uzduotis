import { createHash, randomBytes } from 'node:crypto';
import { getDatabasePool } from '../database/pool.js';

export const sessionLifetimeSeconds = 8 * 60 * 60;

function hashSessionToken(token) {
  return createHash('sha256').update(token).digest();
}

export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const [result] = await getDatabasePool().execute(
    `INSERT INTO user_sessions (token_hash, user_id, expires_at)
     SELECT ?, id, TIMESTAMPADD(SECOND, ?, UTC_TIMESTAMP())
     FROM users
     WHERE id = ? AND is_blocked = FALSE
     FOR SHARE`,
    [hashSessionToken(token), sessionLifetimeSeconds, userId],
  );

  return result.affectedRows === 1 ? token : null;
}

export async function findSessionUser(token) {
  const [users] = await getDatabasePool().execute(
    `SELECT u.id, u.email, u.role
     FROM user_sessions AS s
     JOIN users AS u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP() AND u.is_blocked = FALSE`,
    [hashSessionToken(token)],
  );

  return users[0] ?? null;
}

export async function deleteSession(token) {
  await getDatabasePool().execute(
    'DELETE FROM user_sessions WHERE token_hash = ?',
    [hashSessionToken(token)],
  );
}
