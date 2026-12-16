import { randomBytes, scrypt } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const keyLength = 32;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, keyLength, scryptOptions);
  const { N, r, p } = scryptOptions;

  return ['scrypt', N, r, p, salt.toString('base64url'), key.toString('base64url')].join('$');
}
