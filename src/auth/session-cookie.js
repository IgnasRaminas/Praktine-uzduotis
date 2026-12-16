import { parseCookie } from 'cookie';
import { sessionLifetimeSeconds } from './session-store.js';

const sessionCookieName = 'miesto_renginiai_session';
const sessionTokenPattern = /^[A-Za-z0-9_-]{43}$/;
const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
};

export function readSessionCookie(request) {
  const token = parseCookie(request.headers.cookie ?? '')[sessionCookieName];
  return token && sessionTokenPattern.test(token) ? token : null;
}

export function setSessionCookie(response, token) {
  response.cookie(sessionCookieName, token, {
    ...sessionCookieOptions,
    maxAge: sessionLifetimeSeconds * 1000,
  });
}

export function clearSessionCookie(response) {
  response.clearCookie(sessionCookieName, sessionCookieOptions);
}
