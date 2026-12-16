import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { HttpError } from '../http/errors.js';
import { logIn } from './login.js';
import { registerUser } from './registration.js';
import { requireSession } from './require-session.js';
import { clearSessionCookie, readSessionCookie, setSessionCookie } from './session-cookie.js';
import { deleteSession } from './session-store.js';

export const authRouter = express.Router();

const parseJson = express.json({ limit: '8kb' });
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: { message: 'Per daug bandymų prisijungti. Pabandykite vėliau.' } },
});

function requireJson(request, _response, next) {
  const contentType = request.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return next(new HttpError(415, 'Užklausoje naudokite JSON formatą.'));
  }

  return next();
}

authRouter.post('/register', requireJson, parseJson, async (request, response) => {
  const user = await registerUser(request.body ?? {});
  response.status(201).json({ user });
});

authRouter.post('/login', loginRateLimit, requireJson, parseJson, async (request, response) => {
  const { token, user } = await logIn(request.body ?? {});
  setSessionCookie(response, token);
  response.set('Cache-Control', 'no-store').json({ user });
});

authRouter.get('/me', requireSession, (request, response) => {
  response.json({ user: request.user });
});

authRouter.post('/logout', requireJson, parseJson, async (request, response) => {
  const token = readSessionCookie(request);
  if (token) {
    await deleteSession(token);
  }

  clearSessionCookie(response);
  response.set('Cache-Control', 'no-store').status(204).end();
});
