import express from 'express';
import { HttpError } from '../http/errors.js';
import { registerUser } from './registration.js';

export const authRouter = express.Router();

authRouter.use(express.json({ limit: '8kb' }));

authRouter.post('/register', async (request, response) => {
  if (request.is('application/json') === false) {
    throw new HttpError(415, 'Užklausoje naudokite JSON formatą.');
  }

  const user = await registerUser(request.body ?? {});
  response.status(201).json({ user });
});
