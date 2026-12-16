import { HttpError } from '../http/errors.js';
import { parseId } from '../http/input.js';
import { blockRegularUser } from './repository.js';

export async function blockUser(rawId) {
  const id = parseId(rawId);
  if (id === null) {
    throw new HttpError(400, 'Netinkamas naudotojo identifikatorius.');
  }

  const user = await blockRegularUser(id);
  if (!user) {
    throw new HttpError(404, 'Naudotojas nerastas.');
  }

  return user;
}
