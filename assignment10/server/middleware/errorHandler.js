import { translateError } from "../utils/errorTranslator.js";

export function notFoundHandler(req, res) {
  return res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const { status, body } = translateError(err);
  if (status >= 500) {
    console.error("Unhandled server error:", err);
  }
  return res.status(status).json(body);
}