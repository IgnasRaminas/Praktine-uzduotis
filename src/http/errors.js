export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const requestErrorMessages = new Map([
  [400, 'Netinkamas užklausos turinys.'],
  [413, 'Užklausos turinys per didelis.'],
  [415, 'Nepalaikomas užklausos formatas.'],
]);

export function handleHttpError(error, _request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof HttpError) {
    return response.status(error.status).json({ error: { message: error.message } });
  }

  const requestMessage = error.expose === true && requestErrorMessages.get(error.status);
  if (requestMessage) {
    return response.status(error.status).json({ error: { message: requestMessage } });
  }

  console.error('Unhandled request error:', error.code ?? error.name);
  return response.status(500).json({ error: { message: 'Įvyko serverio klaida.' } });
}
