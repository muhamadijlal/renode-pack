import { describe, expect, it, vi } from 'vitest';
import { sendSuccess } from '../../../src/utils/response.js';

// res.status() harus return `res` lagi supaya bisa disambung .json()
function buildFakeResponse() {
  const res = { json: vi.fn() };
  res.status = vi.fn().mockReturnValue(res);
  return res;
}

describe('sendSuccess', () => {
  it('tanpa opsi', () => {
    const res = buildFakeResponse();

    sendSuccess(res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'OK', data: null });
  });

  it('dengan statusCode, message, data, dan meta', () => {
    const res = buildFakeResponse();

    sendSuccess(res, { statusCode: 201, message: 'Dibuat', data: { id: 1 }, meta: { total: 1 } });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Dibuat', data: { id: 1 }, meta: { total: 1 } });
  });
});
