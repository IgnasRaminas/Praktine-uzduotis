import { createHash, randomBytes } from 'node:crypto';
import { getDatabasePool } from '../database/pool.js';

export const sessionLifetimeSeconds = 8 * 60 * 60;

export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest();
  const [result] = await getDatabasePool().execute(
    `INSERT INTO user_sessions (token_hash, user_id, expires_at)
     SELECT ?, id, TIMESTAMPADD(SECOND, ?, UTC_TIMESTAMP())
     FROM users
     WHERE id = ? AND is_blocked = FALSE`,
    [tokenHash, sessionLifetimeSeconds, userId],
  );

  return result.affectedRows === 1 ? token : null;
}
