import express from 'express';
import { HttpError } from './errors.js';

export const parseJson = express.json({ limit: '8kb' });

export function requireJson(request, _response, next) {
  const contentType = request.get('content-type')?.split(';', 1)[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    return next(new HttpError(415, 'Užklausoje naudokite JSON formatą.'));
  }

  return next();
}
