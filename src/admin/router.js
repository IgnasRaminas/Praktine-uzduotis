import express from 'express';
import { requireSession } from '../auth/require-session.js';
import { listCategories } from '../categories/repository.js';
import { createCategory } from '../categories/service.js';
import { HttpError } from '../http/errors.js';
import { parseJson, requireJson } from '../http/json.js';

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
