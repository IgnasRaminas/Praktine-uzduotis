import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { adminRouter } from './admin/router.js';
import { authRouter } from './auth/router.js';
import { getDatabasePool } from './database/pool.js';
import { eventsRouter } from './events/router.js';
import { handleHttpError } from './http/errors.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.disable('x-powered-by');
app.use('/api/auth', authRouter);
app.use('/api/admin', adminRouter);
app.use('/api/events', eventsRouter);
const clientDirectory = fileURLToPath(new URL('../client/dist/', import.meta.url));
app.use(express.static(clientDirectory));
app.get('/admin', (_request, response) => response.sendFile('index.html', { root: clientDirectory }));
app.use(handleHttpError);

let database;

try {
  database = getDatabasePool();
  await database.query('SELECT 1');

  const server = app.listen(port);
  await once(server, 'listening');
  console.log(`Server listening on port ${server.address().port}`);
} catch (error) {
  console.error(`Could not start the server: ${error.message}`);
  process.exitCode = 1;
  await database?.end();
}
