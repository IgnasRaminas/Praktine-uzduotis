import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { getDatabaseConfig } from '../src/database/config.js';

try {
  const config = getDatabaseConfig();
  const schema = await readFile(new URL('../database/schema.sql', import.meta.url), 'utf8');
  const connection = await mysql.createConnection({ ...config, multipleStatements: true });

  try {
    await connection.query(schema);
  } finally {
    await connection.end();
  }

  console.log('Database schema initialized.');
} catch (error) {
  console.error(`Could not initialize the database: ${error.message}`);
  process.exitCode = 1;
}
