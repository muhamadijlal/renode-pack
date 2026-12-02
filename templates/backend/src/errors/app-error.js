/**
 * Daftar error yang "sengaja" dilempar oleh aplikasi.
 *
 * Di service cukup:  throw new NotFoundError('User tidak ditemukan');
 * Error handler (middlewares/error-handler.js) yang akan mengubahnya
 * jadi response JSON dengan status code yang benar.
 *
 * Error di luar daftar ini (bug, DB mati, dll) otomatis jadi 500.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Request tidak valid', details = null) {
    super(message, 400, details);
  }
}

export class ValidationError extends AppError {
  constructor(details, message = 'Data yang dikirim tidak valid') {
    super(message, 422, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Silakan login terlebih dahulu') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Anda tidak punya akses ke resource ini') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Data tidak ditemukan') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Data sudah ada') {
    super(message, 409);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Terlalu banyak request') {
    super(message, 429);
  }
}
