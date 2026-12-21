const INTERNAL_ERROR = "Eroare internă a serverului";
const INVALID_JSON = "Corpul cererii nu este un JSON valid";
const INVALID_REQUEST = "Cererea nu este validă";

// Registered after all routes: no route matched the request.
function notFound(req, res) {
  res.status(404).json({ error: `Ruta ${req.method} ${req.path} nu există` });
}

// Express recognizes an error handler by its four parameters.
function handleError(error, req, res, next) {
  // A response already started cannot be replaced; Express closes the connection.
  if (res.headersSent) return next(error);
  const status = error.status >= 400 && error.status < 600 ? error.status : 500;
  if (status >= 500) {
    // The stack trace goes only to the server log, never to the client.
    console.error(error);
    return res.status(status).json({ error: INTERNAL_ERROR });
  }
  // Library messages are English and may reveal internals: send our own.
  const message = error.type === "entity.parse.failed" ? INVALID_JSON : INVALID_REQUEST;
  res.status(status).json({ error: message });
}

module.exports = { notFound, handleError };
