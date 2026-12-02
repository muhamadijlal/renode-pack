/**
 * Helper so EVERY success response has the same shape:
 *   { success: true, message: '...', data: {...}, meta: {...} }
 *
 * Usage in a controller:
 *   sendSuccess(res, { data: user });
 *   sendSuccess(res, { statusCode: 201, message: 'User created', data: user });
 */
export function sendSuccess(res, { statusCode = 200, message = 'OK', data = null, meta } = {}) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}
