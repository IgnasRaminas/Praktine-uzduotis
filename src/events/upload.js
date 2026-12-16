import multer from 'multer';
import { HttpError } from '../http/errors.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 4, fieldSize: 1024, fieldNameSize: 32 },
}).single('photo');

export function parseEventForm(request, response, next) {
  if (request.get('X-Requested-With') !== 'XMLHttpRequest') {
    return next(new HttpError(403, 'Renginį pateikite per programos formą.'));
  }

  if (!request.is('multipart/form-data')) {
    return next(new HttpError(415, 'Pateikite renginio duomenis ir nuotrauką formoje.'));
  }

  return upload(request, response, (error) => {
    if (!error) {
      return next();
    }

    if (error.code === 'LIMIT_FILE_SIZE') {
      return next(new HttpError(413, 'Nuotrauka turi būti ne didesnė nei 5 MB.'));
    }

    return next(new HttpError(400, 'Netinkami renginio formos duomenys.'));
  });
}
