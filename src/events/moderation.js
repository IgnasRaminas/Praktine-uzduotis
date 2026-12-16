import { HttpError } from '../http/errors.js';
import { parseId } from '../http/input.js';
import { changeEventStatus } from './moderation-repository.js';

const moderationStatuses = new Set(['approved', 'blocked']);

export async function moderateEvent(rawId, { status, version }) {
  const eventId = parseId(rawId);
  if (eventId === null) {
    throw new HttpError(400, 'Netinkamas renginio identifikatorius.');
  }

  if (!moderationStatuses.has(status)) {
    throw new HttpError(422, 'Pasirinkite, ar renginį patvirtinti, ar užblokuoti.');
  }

  if (typeof version !== 'string' || !/^[a-f0-9]{64}$/.test(version)) {
    throw new HttpError(422, 'Pateikite peržiūrėto renginio versiją.');
  }

  const result = await changeEventStatus(eventId, status, version);
  if (!result) {
    throw new HttpError(404, 'Renginys nerastas.');
  }

  if (result.conflict) {
    throw new HttpError(409, 'Renginys pasikeitė. Atnaujinkite sąrašą ir peržiūrėkite jį iš naujo.');
  }

  return result.event;
}
