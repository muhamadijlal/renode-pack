/**
 * Errors the app throws ON PURPOSE.
 *
 * In a service:  throw new NotFoundError('User not found');
 * The error handler (middlewares/error-handler.js) turns it into a JSON
 * response with the right HTTP status code.
 *
 * Any other error (a bug, the database is down, ...) becomes a 500.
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
  constructor(message = 'Bad request', details = null) {
    super(message, 400, details);
  }
}

export class ValidationError extends AppError {
  constructor(details, message = 'The submitted data is invalid') {
    super(message, 422, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Please log in first') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'You do not have permission to access this resource', details = null) {
    super(message, 403, details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Data not found') {
    super(message, 404);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Data already exists') {
    super(message, 409);
  }
}

export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429);
  }
}
