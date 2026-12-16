import { HttpError } from '../http/errors.js';
import { readSessionCookie } from './session-cookie.js';
import { findSessionUser } from './session-store.js';

export async function requireSession(request, response, next) {
  response.set('Cache-Control', 'no-store');

  const token = readSessionCookie(request);
  const user = token ? await findSessionUser(token) : null;
  if (!user) {
    throw new HttpError(401, 'Prisijunkite, kad galėtumėte tęsti.');
  }

  request.user = user;
  next();
}
