import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const deriveKey = promisify(scrypt);
const scryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const keyLength = 32;
const saltLength = 16;
const dummySalt = randomBytes(saltLength);
const hashPrefix = ['scrypt', scryptOptions.N, scryptOptions.r, scryptOptions.p].join('$');

export async function hashPassword(password) {
  const salt = randomBytes(saltLength);
  const key = await deriveKey(password, salt, keyLength, scryptOptions);

  return [hashPrefix, salt.toString('base64url'), key.toString('base64url')].join('$');
}

export async function verifyPassword(password, passwordHash) {
  const parts = passwordHash?.split('$') ?? [];
  const salt = Buffer.from(parts[4] ?? '', 'base64url');
  const expectedKey = Buffer.from(parts[5] ?? '', 'base64url');
  const isValidHash = parts.length === 6
    && parts.slice(0, 4).join('$') === hashPrefix
    && salt.length === saltLength
    && expectedKey.length === keyLength;

  const key = await deriveKey(password, isValidHash ? salt : dummySalt, keyLength, scryptOptions);
  return isValidHash && timingSafeEqual(key, expectedKey);
}
