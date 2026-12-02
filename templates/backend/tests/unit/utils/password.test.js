import { describe, expect, it } from 'vitest';
import { hashPassword, isPasswordMatch } from '../../../src/utils/password.js';

describe('hashPassword', () => {
  it('returns a hash that is different from the plain password', async () => {
    const result = await hashPassword('secret123');

    expect(result).not.toBe('secret123');
    expect(result).toEqual(expect.any(String));
  });
});

describe('isPasswordMatch', () => {
  it('returns true for the correct password', async () => {
    const passwordHash = await hashPassword('secret123');

    expect(await isPasswordMatch('secret123', passwordHash)).toBe(true);
  });

  it('returns false for a wrong password', async () => {
    const passwordHash = await hashPassword('secret123');

    expect(await isPasswordMatch('wrong', passwordHash)).toBe(false);
  });
});
