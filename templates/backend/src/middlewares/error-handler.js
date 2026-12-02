/**
 * SATU tempat untuk menangani SEMUA error.
 *
 * Express 5 otomatis menangkap error dari fungsi async, jadi di controller
 * dan service TIDAK PERLU try/catch. Cukup `throw`, semuanya berakhir di sini.
 *
 * Format response error:
 *   { success: false, message: '...', errors: [...] }
 *
 * Untuk error 500 di development ada tambahan `debug.location` -> file & baris penyebab error.
 * Di production `debug` disembunyikan, tapi tetap tercatat di storage/logs/error-*.log
 */
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../errors/app-error.js';

const INTERNAL_SERVER_ERROR = 500;
const INVALID_JSON_STATUS = 400;

/**
 * Ambil hanya baris stack trace dari kode project kamu (buang node_modules & internal Node),
 * supaya langsung kelihatan file & baris mana yang perlu diperbaiki.
 */
function buildDebugInfo(error) {
  const projectStackLines = (error.stack ?? '')
    .split('\n')
    .slice(1)
    .map((line) => line.trim())
    .filter((line) => !line.includes('node_modules') && !line.includes('node:'));

  return {
    error: error.message,
    location: projectStackLines[0] ?? 'tidak diketahui',
    stack: projectStackLines,
  };
}

// eslint-disable-next-line no-unused-vars -- Express butuh 4 parameter untuk error handler
export function errorHandler(error, req, res, next) {
  const isKnownError = error instanceof AppError;
  const isInvalidJson = error.type === 'entity.parse.failed';

  let statusCode = INTERNAL_SERVER_ERROR;
  let message = 'Terjadi kesalahan pada server';

  if (isKnownError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (isInvalidJson) {
    statusCode = INVALID_JSON_STATUS;
    message = 'Format JSON tidak valid';
  }

  // Error tak terduga (bug) dicatat lengkap dengan stack trace
  if (statusCode >= INTERNAL_SERVER_ERROR) {
    logger.error(error.message, {
      method: req.method,
      url: req.originalUrl,
      userId: req.user?.id,
      stack: error.stack,
    });
  }

  const body = { success: false, message };
  if (isKnownError && error.details) body.errors = error.details;
  const isServerError = statusCode >= INTERNAL_SERVER_ERROR;
  if (env.isDevelopment && isServerError) {
    body.debug = buildDebugInfo(error);
  }

  res.status(statusCode).json(body);
}
