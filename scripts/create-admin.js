import { isValidPassword, normalizeEmail } from '../src/auth/credentials.js';
import { hashPassword } from '../src/auth/passwords.js';
import { closeDatabasePool } from '../src/database/pool.js';
import { insertUser } from '../src/users/repository.js';

try {
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !isValidPassword(password)) {
    throw new Error('Nustatykite galiojantį ADMIN_EMAIL ir 15–128 simbolių ADMIN_PASSWORD.');
  }

  const passwordHash = await hashPassword(password);
  const id = await insertUser(email, passwordHash, 'admin');
  if (id === null) {
    throw new Error('Šis el. pašto adresas jau užregistruotas.');
  }

  console.log('Administratoriaus paskyra sukurta.');
} catch (error) {
  console.error(`Nepavyko sukurti administratoriaus paskyros. ${error.message}`);
  process.exitCode = 1;
} finally {
  await closeDatabasePool();
}
