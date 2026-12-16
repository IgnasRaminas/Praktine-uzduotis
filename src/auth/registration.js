import validator from 'validator';
import { HttpError } from '../http/errors.js';
import { insertUser } from '../users/repository.js';
import { hashPassword } from './passwords.js';

export async function registerUser({ email, password }) {
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!validator.isEmail(normalizedEmail, { allow_utf8_local_part: false })) {
    throw new HttpError(422, 'Įveskite galiojantį el. pašto adresą.');
  }

  const passwordLength = typeof password === 'string' ? Array.from(password).length : 0;
  if (passwordLength < 15 || passwordLength > 128 || !password.isWellFormed() || !password.trim()) {
    throw new HttpError(422, 'Įveskite 15–128 simbolių slaptažodį.');
  }

  const passwordHash = await hashPassword(password);
  const id = await insertUser(normalizedEmail, passwordHash);
  if (id === null) {
    throw new HttpError(409, 'Šis el. pašto adresas jau užregistruotas.');
  }

  return { id, email: normalizedEmail };
}
