import { HttpError } from '../http/errors.js';
import { blockRegularUser } from './repository.js';

export async function blockUser(rawId) {
  const id = Number(rawId);
  if (!/^[1-9]\d*$/.test(rawId) || id > 0xffffffff) {
    throw new HttpError(400, 'Netinkamas naudotojo identifikatorius.');
  }

  const user = await blockRegularUser(id);
  if (!user) {
    throw new HttpError(404, 'Naudotojas nerastas.');
  }

  return user;
}
