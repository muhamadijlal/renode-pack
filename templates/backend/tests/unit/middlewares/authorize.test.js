import { describe, expect, it, vi } from 'vitest';
import { PERMISSIONS } from '../../../src/constants/permissions.js';
import { ForbiddenError, UnauthorizedError } from '../../../src/errors/app-error.js';
import { authorize } from '../../../src/middlewares/authorize.js';
import * as permissionService from '../../../src/services/permission.service.js';

vi.mock('../../../src/services/permission.service.js');

// Run the middleware and return what it passed to next()
async function runMiddleware(middleware, req) {
  const next = vi.fn();
  await middleware(req, {}, next);
  return next.mock.calls[0][0];
}

describe('authorize', () => {
  it('rejects with UnauthorizedError when there is no logged-in user', async () => {
    const result = await runMiddleware(authorize(PERMISSIONS.USERS_READ), {});

    expect(result).toBeInstanceOf(UnauthorizedError);
  });

  it('rejects with ForbiddenError listing the missing permissions', async () => {
    vi.mocked(permissionService.getUserPermissions).mockResolvedValue(['users.read']);

    const result = await runMiddleware(authorize(PERMISSIONS.USERS_READ, PERMISSIONS.USERS_DELETE), { user: { id: 1 } });

    expect(result).toBeInstanceOf(ForbiddenError);
    expect(result.details).toEqual({ missingPermissions: ['users.delete'] });
  });

  it('continues and attaches permissions when the user has all of them', async () => {
    vi.mocked(permissionService.getUserPermissions).mockResolvedValue(['users.delete', 'users.read']);
    const req = { user: { id: 1 } };

    const result = await runMiddleware(authorize(PERMISSIONS.USERS_READ), req);

    expect(result).toBeUndefined(); // next() called without an error
    expect(req.user.permissions).toEqual(['users.delete', 'users.read']);
  });
});
