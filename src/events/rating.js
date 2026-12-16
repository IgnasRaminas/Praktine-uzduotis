import { HttpError } from '../http/errors.js';
import { parseId } from '../http/input.js';
import { recordEventRating } from './repository.js';

export async function rateEvent(rawId) {
  const eventId = parseId(rawId);
  if (eventId === null) {
    throw new HttpError(400, 'Netinkamas renginio identifikatorius.');
  }

  const ratingCount = await recordEventRating(eventId);
  if (ratingCount === null) {
    throw new HttpError(404, 'Renginys nerastas.');
  }

  return { ratingCount };
}
