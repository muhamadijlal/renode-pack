import { describe, expect, it, vi } from 'vitest';
import { hashPassword, isPasswordMatch } from '../../../src/utils/password.js';

describe('hashPassword', () => {
  it('hasil hash berbeda dari password asli', async () => {
    const result = await hashPassword('rahasia123');

    expect(result).not.toBe('rahasia123');
    expect(result).toEqual(expect.any(String));
  });
});

describe('isPasswordMatch', () => {
  it('password benar', async () => {
    const passwordHash = await hashPassword('rahasia123');

    expect(await isPasswordMatch('rahasia123', passwordHash)).toBe(true);
  });

  it('password salah', async () => {
    const passwordHash = await hashPassword('rahasia123');

    expect(await isPasswordMatch('salah', passwordHash)).toBe(false);
  });
});
