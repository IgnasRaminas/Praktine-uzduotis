import validator from 'validator';

const eventTimePattern = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;

export function parseEventTime(value) {
  if (typeof value !== 'string' || !eventTimePattern.test(value) || !validator.isISO8601(value, { strict: true })) {
    return null;
  }

  const date = new Date(value);
  const year = date.getUTCFullYear();
  return Number.isFinite(year) && year >= 1000 && year <= 9999 ? date : null;
}

export function toSqlUtcTime(date) {
  return date.toISOString().slice(0, -1).replace('T', ' ');
}
