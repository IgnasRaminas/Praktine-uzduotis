import { HttpError } from '../http/errors.js';
import { normalizeSingleLine } from '../http/input.js';
import { insertCategory } from './repository.js';

export async function createCategory(name) {
  const normalizedName = normalizeSingleLine(name, 100);
  if (!normalizedName) {
    throw new HttpError(422, 'Įveskite kategorijos pavadinimą, ne ilgesnį nei 100 simbolių.');
  }

  const category = await insertCategory(normalizedName);
  if (!category) {
    throw new HttpError(409, 'Kategorija tokiu pavadinimu jau yra.');
  }

  return category;
}
