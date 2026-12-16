import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { HttpError } from '../http/errors.js';
import { logIn } from './login.js';
import { registerUser } from './registration.js';
import { sessionLifetimeSeconds } from './session-store.js';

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
  if (request.is('application/json') === false) {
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
  response.cookie('miesto_renginiai_session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: sessionLifetimeSeconds * 1000,
  });
  response.set('Cache-Control', 'no-store').json({ user });
});
