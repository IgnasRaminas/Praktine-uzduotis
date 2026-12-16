import express from 'express';
import { requireSession } from '../auth/require-session.js';
import { listCategories } from '../categories/repository.js';
import { createCategory } from '../categories/service.js';
import { listEventsForModeration } from '../events/moderation-repository.js';
import { moderateEvent } from '../events/moderation.js';
import { HttpError } from '../http/errors.js';
import { parseJson, requireJson } from '../http/json.js';
import { blockUser } from '../users/moderation.js';
import { listRegularUsers } from '../users/repository.js';

export const adminRouter = express.Router();

function requireAdmin(request, _response, next) {
  if (request.user.role !== 'admin') {
    return next(new HttpError(403, 'Šis veiksmas prieinamas tik administratoriams.'));
  }

  return next();
}

adminRouter.use(requireSession, requireAdmin);

adminRouter.get('/categories', async (_request, response) => {
  const categories = await listCategories();
  response.json({ categories });
});

adminRouter.post('/categories', requireJson, parseJson, async (request, response) => {
  const category = await createCategory(request.body?.name);
  response.status(201).json({ category });
});

adminRouter.get('/users', async (_request, response) => {
  const users = await listRegularUsers();
  response.json({ users });
});

adminRouter.put('/users/:id/block', async (request, response) => {
  const user = await blockUser(request.params.id);
  response.json({ user });
});

adminRouter.get('/events', async (_request, response) => {
  const events = await listEventsForModeration();
  response.json({ events });
});

adminRouter.put('/events/:id/status', requireJson, parseJson, async (request, response) => {
  const event = await moderateEvent(request.params.id, request.body ?? {});
  response.json({ event });
});
