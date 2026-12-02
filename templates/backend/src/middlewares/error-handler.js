/**
 * ONE place that handles EVERY error.
 *
 * Express 5 automatically catches errors from async functions, so controllers
 * and services do NOT need try/catch. Just `throw` and it ends up here.
 *
 * Error response shape:
 *   { success: false, message: '...', errors: [...] }
 *
 * For 500 errors in development there is an extra `debug.location`: the file and
 * line that caused the error. In production `debug` is hidden, but the error is
 * still written to storage/logs/error-*.log
 */
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../errors/app-error.js';

const INTERNAL_SERVER_ERROR = 500;
const INVALID_JSON_STATUS = 400;

/**
 * Keep only the stack trace lines from YOUR code (drop node_modules and Node internals),
 * so the file and line to fix are visible right away.
 */
function buildDebugInfo(error) {
  const projectStackLines = (error.stack ?? '')
    .split('\n')
    .slice(1)
    .map((line) => line.trim())
    .filter((line) => !line.includes('node_modules') && !line.includes('node:'));

  return {
    error: error.message,
    location: projectStackLines[0] ?? 'unknown',
    stack: projectStackLines,
  };
}

// eslint-disable-next-line no-unused-vars -- Express needs 4 parameters to detect an error handler
export function errorHandler(error, req, res, next) {
  const isKnownError = error instanceof AppError;
  const isInvalidJson = error.type === 'entity.parse.failed';

  let statusCode = INTERNAL_SERVER_ERROR;
  let message = 'Something went wrong on the server';

  if (isKnownError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (isInvalidJson) {
    statusCode = INVALID_JSON_STATUS;
    message = 'Invalid JSON format';
  }

  const isServerError = statusCode >= INTERNAL_SERVER_ERROR;

  // Unexpected errors (bugs) are logged with the full stack trace
  if (isServerError) {
    logger.error(error.message, {
      method: req.method,
      url: req.originalUrl,
      userId: req.user?.id,
      stack: error.stack,
    });
  }

  const body = { success: false, message };
  if (isKnownError && error.details) body.errors = error.details;
  if (env.isDevelopment && isServerError) body.debug = buildDebugInfo(error);

  res.status(statusCode).json(body);
}
