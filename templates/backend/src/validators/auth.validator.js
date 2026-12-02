/**
 * Input validation rules for the auth endpoints.
 * To change a rule (e.g. minimum password length), change it here.
 */
import { z } from 'zod';

const PASSWORD_MIN_LENGTH = 8;

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.email('Invalid email format').trim().toLowerCase(),
  password: z.string().min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`),
});

export const loginSchema = z.object({
  email: z.email('Invalid email format').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});
