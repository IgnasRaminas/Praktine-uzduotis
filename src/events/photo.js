import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { HttpError } from '../http/errors.js';

const supportedFormats = new Set(['jpeg', 'png', 'webp']);
const invalidPhotoMessage = 'Įkelkite tinkamą JPG, PNG arba WebP nuotrauką.';

export async function prepareEventPhoto(buffer) {
  if (!buffer?.length) {
    throw new HttpError(422, 'Įkelkite renginio nuotrauką.');
  }

  try {
    const input = sharp(buffer, { limitInputPixels: 24_000_000 });
    const { format, pages = 1 } = await input.metadata();
    if (!supportedFormats.has(format) || pages !== 1) {
      throw new HttpError(422, invalidPhotoMessage);
    }

    const contents = await input
      .autoOrient()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp()
      .toBuffer();

    const id = randomUUID();
    return { id, contents, path: `/api/events/photos/${id}` };
  } catch (error) {
    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(422, invalidPhotoMessage);
  }
}
