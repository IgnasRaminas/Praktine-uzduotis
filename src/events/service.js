import validator from 'validator';
import { HttpError } from '../http/errors.js';
import { normalizeSingleLine, parseId } from '../http/input.js';
import { prepareEventPhoto } from './photo.js';
import { deleteOwnedEvent, findManageablePhoto, insertEvent, updateOwnedEvent } from './repository.js';

const eventTimePattern = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/;
const invalidTimeMessage = 'Įveskite galiojantį renginio laiką su laiko juosta.';
const eventNotFoundMessage = 'Renginys nerastas.';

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

function readEventFields(fields) {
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

  return { title, categoryId, startsAt, location };
}

function readEventId(rawId) {
  const eventId = parseId(rawId);
  if (eventId === null) {
    throw new HttpError(400, 'Netinkamas renginio identifikatorius.');
  }

  return eventId;
}

function eventSaveError(error) {
  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return new HttpError(422, 'Pasirinkta kategorija nerasta.');
  }

  return error;
}

export async function createEvent(userId, fields, photoBuffer) {
  const event = readEventFields(fields);
  const photo = await prepareEventPhoto(photoBuffer);

  try {
    const id = await insertEvent(userId, event, photo);
    if (id === null) {
      throw new HttpError(401, 'Prisijunkite, kad galėtumėte tęsti.');
    }

    return { id };
  } catch (error) {
    throw eventSaveError(error);
  }
}

export async function editEvent(userId, rawId, fields, photoBuffer) {
  const eventId = readEventId(rawId);
  const changes = readEventFields(fields);
  const photo = photoBuffer ? await prepareEventPhoto(photoBuffer) : null;

  try {
    const event = await updateOwnedEvent(userId, eventId, changes, photo);
    if (!event) {
      throw new HttpError(404, eventNotFoundMessage);
    }

    return event;
  } catch (error) {
    throw eventSaveError(error);
  }
}

export async function removeEvent(userId, rawId) {
  const eventId = readEventId(rawId);
  if (!await deleteOwnedEvent(userId, eventId)) {
    throw new HttpError(404, eventNotFoundMessage);
  }
}

export async function viewEventPhoto(photoId, user) {
  if (!validator.isUUID(photoId, '4')) {
    throw new HttpError(404, 'Nuotrauka nerasta.');
  }

  const contents = await findManageablePhoto(photoId, user);
  if (!contents) {
    throw new HttpError(404, 'Nuotrauka nerasta.');
  }

  return contents;
}
