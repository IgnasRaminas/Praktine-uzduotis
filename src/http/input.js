export function parseId(value) {
  if (typeof value !== 'string' || !/^[1-9]\d{0,9}$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return id <= 0xffffffff ? id : null;
}

export function normalizeSingleLine(value, maxLength) {
  if (typeof value !== 'string' || !value.isWellFormed()) {
    return null;
  }

  const text = value.trim().normalize('NFC');
  if (!text || Array.from(text).length > maxLength || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(text)) {
    return null;
  }

  return text;
}
