import { HttpError } from '../http/errors.js';
import { insertUser } from '../users/repository.js';
import { isValidPassword, normalizeEmail } from './credentials.js';
import { hashPassword } from './passwords.js';

export async function registerUser({ email, password }) {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    throw new HttpError(422, 'Įveskite galiojantį el. pašto adresą.');
  }

  if (!isValidPassword(password)) {
    throw new HttpError(422, 'Įveskite 15–128 simbolių slaptažodį.');
  }

  const passwordHash = await hashPassword(password);
  const id = await insertUser(normalizedEmail, passwordHash);
  if (id === null) {
    throw new HttpError(409, 'Šis el. pašto adresas jau užregistruotas.');
  }

  return { id, email: normalizedEmail };
}
