import { describe, expect, it, vi } from 'vitest';
import { sendSuccess } from '../../../src/utils/response.js';

// res.status() must return `res` again so .json() can be chained
function buildFakeResponse() {
  const res = { json: vi.fn() };
  res.status = vi.fn().mockReturnValue(res);
  return res;
}

describe('sendSuccess', () => {
  it('sends status 200 with { success, message, data } by default', () => {
    const res = buildFakeResponse();

    sendSuccess(res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'OK', data: null });
  });

  it('includes statusCode, message, data and meta when given', () => {
    const res = buildFakeResponse();

    sendSuccess(res, { statusCode: 201, message: 'Created', data: { id: 1 }, meta: { total: 1 } });

    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ success: true, message: 'Created', data: { id: 1 }, meta: { total: 1 } });
  });
});
