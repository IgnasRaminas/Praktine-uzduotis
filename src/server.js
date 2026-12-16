import { once } from 'node:events';
import express from 'express';
import { getDatabasePool } from './database/pool.js';

const app = express();
const port = Number(process.env.PORT || 3000);

app.disable('x-powered-by');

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
