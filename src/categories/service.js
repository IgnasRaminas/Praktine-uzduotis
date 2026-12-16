import { HttpError } from '../http/errors.js';
import { insertCategory } from './repository.js';

export async function createCategory(name) {
  const normalizedName = typeof name === 'string' && name.isWellFormed()
    ? name.trim().normalize('NFC')
    : '';

  if (!normalizedName || Array.from(normalizedName).length > 100 || /[\p{Cc}\p{Zl}\p{Zp}]/u.test(normalizedName)) {
    throw new HttpError(422, 'Įveskite kategorijos pavadinimą, ne ilgesnį nei 100 simbolių.');
  }

  const category = await insertCategory(normalizedName);
  if (!category) {
    throw new HttpError(409, 'Kategorija tokiu pavadinimu jau yra.');
  }

  return category;
}
