/**
 * Helper supaya SEMUA response sukses punya format yang sama:
 *   { success: true, message: '...', data: {...}, meta: {...} }
 *
 * Cara pakai di controller:
 *   sendSuccess(res, { data: user });
 *   sendSuccess(res, { statusCode: 201, message: 'User dibuat', data: user });
 */
export function sendSuccess(res, { statusCode = 200, message = 'OK', data = null, meta } = {}) {
  const body = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}
