import express from 'express';
import { getSessionUser, requireSession } from '../auth/require-session.js';
import { listCategories } from '../categories/repository.js';
import { parseJson, requireJson } from '../http/json.js';
import { getPublicEvents } from './public.js';
import { rateEvent } from './rating.js';
import { listOwnedEvents } from './repository.js';
import { createEvent, editEvent, removeEvent, viewEventPhoto } from './service.js';
import { parseEventForm } from './upload.js';

export const eventsRouter = express.Router();

eventsRouter.get('/', async (request, response) => {
  const events = await getPublicEvents(request.query);
  response.set('Cache-Control', 'no-store').json({ events });
});

eventsRouter.post('/', requireSession, parseEventForm, async (request, response) => {
  const event = await createEvent(request.user.id, request.body ?? {}, request.file?.buffer);
  response.status(201).json({ event });
});

eventsRouter.get('/categories', async (_request, response) => {
  const categories = await listCategories();
  response.json({ categories });
});

eventsRouter.get('/mine', requireSession, async (request, response) => {
  const events = await listOwnedEvents(request.user.id);
  response.json({ events });
});

eventsRouter.get('/photos/:photoId', async (request, response) => {
  response.set('Cache-Control', 'no-store');
  const user = await getSessionUser(request);
  const contents = await viewEventPhoto(request.params.photoId, user);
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

eventsRouter.post('/:eventId/ratings', requireJson, parseJson, async (request, response) => {
  const rating = await rateEvent(request.params.eventId);
  response.set('Cache-Control', 'no-store').status(201).json(rating);
});
