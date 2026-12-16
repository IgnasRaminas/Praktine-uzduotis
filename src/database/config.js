import { readFileSync } from 'node:fs';

export function getDatabaseConfig() {
  const { DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD, DB_SERVER_PUBLIC_KEY_FILE } = process.env;
  const database = DB_NAME?.trim();
  const user = DB_USER?.trim();

  if (!database || !user || DB_PASSWORD === undefined) {
    throw new Error('Set DB_NAME, DB_USER and DB_PASSWORD in the environment or .env file.');
  }

  const port = Number(DB_PORT ?? 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT must be an integer between 1 and 65535.');
  }

  const publicKeyFile = DB_SERVER_PUBLIC_KEY_FILE?.trim();
  return {
    host: DB_HOST?.trim() || '127.0.0.1',
    port,
    database,
    user,
    password: DB_PASSWORD,
    serverPublicKey: publicKeyFile ? readFileSync(publicKeyFile) : undefined,
  };
}
