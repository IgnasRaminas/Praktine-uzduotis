import { HttpError } from '../http/errors.js';
import { parseId } from '../http/input.js';
import { listPublicEvents } from './repository.js';
import { parseEventTime, toSqlUtcTime } from './time.js';

function readTimeFilter(value) {
  if (value === undefined) {
    return null;
  }

  const date = parseEventTime(value);
  if (!date) {
    throw new HttpError(422, 'Paieškos laiką pateikite su laiko juosta.');
  }

  return date;
}

export async function getPublicEvents(query) {
  const categoryId = query.categoryId === undefined ? null : parseId(query.categoryId);
  if (query.categoryId !== undefined && categoryId === null) {
    throw new HttpError(422, 'Pasirinkite galiojančią renginio kategoriją.');
  }

  const from = readTimeFilter(query.from);
  const to = readTimeFilter(query.to);
  if (from && to && from >= to) {
    throw new HttpError(422, 'Paieškos pabaiga turi būti vėlesnė už pradžią.');
  }

  return listPublicEvents({
    categoryId,
    from: from && toSqlUtcTime(from),
    to: to && toSqlUtcTime(to),
  });
}
