import validator from 'validator';
import { HttpError } from '../http/errors.js';
import { normalizeSingleLine, parseId } from '../http/input.js';
import { prepareEventPhoto } from './photo.js';
import { insertEvent } from './repository.js';

const eventTimePattern = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
const invalidTimeMessage = 'Įveskite galiojantį renginio laiką su laiko juosta.';

function normalizeEventTime(value) {
  if (typeof value !== 'string' || !eventTimePattern.test(value) || !validator.isISO8601(value, { strict: true })) {
    throw new HttpError(422, invalidTimeMessage);
  }

  const date = new Date(value);
  const year = date.getUTCFullYear();
  if (!Number.isFinite(year) || year < 1000 || year > 9999) {
    throw new HttpError(422, invalidTimeMessage);
  }

  return date.toISOString().slice(0, 19).replace('T', ' ');
}

export async function createEvent(userId, fields, photoBuffer) {
  const title = normalizeSingleLine(fields.title, 160);
  if (!title) {
    throw new HttpError(422, 'Įveskite renginio pavadinimą, ne ilgesnį nei 160 simbolių.');
  }

  const categoryId = parseId(fields.categoryId);
  if (categoryId === null) {
    throw new HttpError(422, 'Pasirinkite renginio kategoriją.');
  }

  const startsAt = normalizeEventTime(fields.startsAt);
  const location = normalizeSingleLine(fields.location, 200);
  if (!location) {
    throw new HttpError(422, 'Įveskite renginio vietą, ne ilgesnę nei 200 simbolių.');
  }

  const photo = await prepareEventPhoto(photoBuffer);
  const photoPath = `/api/events/photos/${photo.id}`;

  try {
    const id = await insertEvent(userId, { title, categoryId, startsAt, location, photoPath }, photo);
    if (id === null) {
      throw new HttpError(401, 'Prisijunkite, kad galėtumėte tęsti.');
    }

    return { id };
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new HttpError(422, 'Pasirinkta kategorija nerasta.');
    }

    throw error;
  }
}
