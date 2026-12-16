import { HttpError } from '../http/errors.js';
import { findUserCredentialsByEmail } from '../users/repository.js';
import { isValidPassword, normalizeEmail } from './credentials.js';
import { verifyPassword } from './passwords.js';
import { createSession } from './session-store.js';

const invalidCredentialsMessage = 'Neteisingas el. pašto adresas arba slaptažodis.';

export async function logIn({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !isValidPassword(password)) {
    throw new HttpError(401, invalidCredentialsMessage);
  }

  const user = await findUserCredentialsByEmail(normalizedEmail);
  const passwordMatches = await verifyPassword(password, user?.passwordHash);
  if (!user || !passwordMatches || user.isBlocked) {
    throw new HttpError(401, invalidCredentialsMessage);
  }

  const token = await createSession(user.id);
  if (token === null) {
    throw new HttpError(401, invalidCredentialsMessage);
  }

  return {
    token,
    user: { id: user.id, email: user.email, role: user.role },
  };
}
