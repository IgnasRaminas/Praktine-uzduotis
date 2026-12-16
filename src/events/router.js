import express from 'express';
import { requireSession } from '../auth/require-session.js';
import { createEvent } from './service.js';
import { parseEventForm } from './upload.js';

export const eventsRouter = express.Router();

eventsRouter.post('/', requireSession, parseEventForm, async (request, response) => {
  const event = await createEvent(request.user.id, request.body ?? {}, request.file?.buffer);
  response.status(201).json({ event });
});
