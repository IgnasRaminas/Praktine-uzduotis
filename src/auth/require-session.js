import { HttpError } from '../http/errors.js';
import { readSessionCookie } from './session-cookie.js';
import { findSessionUser } from './session-store.js';

export async function getSessionUser(request) {
  const token = readSessionCookie(request);
  return token ? findSessionUser(token) : null;
}

export async function requireSession(request, response, next) {
  response.set('Cache-Control', 'no-store');

  const user = await getSessionUser(request);
  if (!user) {
    throw new HttpError(401, 'Prisijunkite, kad galėtumėte tęsti.');
  }

  request.user = user;
  next();
}
