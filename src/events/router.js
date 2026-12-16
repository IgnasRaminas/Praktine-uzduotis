import express from 'express';
import { requireSession } from '../auth/require-session.js';
import { listOwnedEvents } from './repository.js';
import { createEvent, editEvent, removeEvent, viewEventPhoto } from './service.js';
import { parseEventForm } from './upload.js';

export const eventsRouter = express.Router();

eventsRouter.post('/', requireSession, parseEventForm, async (request, response) => {
  const event = await createEvent(request.user.id, request.body ?? {}, request.file?.buffer);
  response.status(201).json({ event });
});

eventsRouter.get('/mine', requireSession, async (request, response) => {
  const events = await listOwnedEvents(request.user.id);
  response.json({ events });
});

eventsRouter.get('/photos/:photoId', requireSession, async (request, response) => {
  const contents = await viewEventPhoto(request.params.photoId, request.user);
  response.set('X-Content-Type-Options', 'nosniff').type('image/webp').send(contents);
});

eventsRouter.put('/:eventId', requireSession, parseEventForm, async (request, response) => {
  const event = await editEvent(request.user.id, request.params.eventId, request.body ?? {}, request.file?.buffer);
  response.json({ event });
});

eventsRouter.delete('/:eventId', requireSession, async (request, response) => {
  await removeEvent(request.user.id, request.params.eventId);
  response.status(204).end();
});
