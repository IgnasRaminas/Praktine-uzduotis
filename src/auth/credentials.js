import validator from 'validator';

export function normalizeEmail(email) {
  const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
  return validator.isEmail(normalized, { allow_utf8_local_part: false }) ? normalized : null;
}

export function isValidPassword(password) {
  if (typeof password !== 'string' || !password.isWellFormed() || !password.trim()) {
    return false;
  }

  const length = Array.from(password).length;
  return length >= 15 && length <= 128;
}
