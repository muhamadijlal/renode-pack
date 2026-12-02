/**
 * Aturan validasi input untuk endpoint auth.
 * Kalau mau ubah aturan (misal password minimal 10 karakter), ubah di sini.
 */
import { z } from 'zod';

const PASSWORD_MIN_LENGTH = 8;

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Nama wajib diisi').max(100),
  email: z.email('Format email tidak valid').trim().toLowerCase(),
  password: z.string().min(PASSWORD_MIN_LENGTH, `Password minimal ${PASSWORD_MIN_LENGTH} karakter`),
});

export const loginSchema = z.object({
  email: z.email('Format email tidak valid').trim().toLowerCase(),
  password: z.string().min(1, 'Password wajib diisi'),
});
