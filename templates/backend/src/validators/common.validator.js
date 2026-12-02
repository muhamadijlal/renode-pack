/**
 * Validasi yang dipakai berulang di banyak module (DRY).
 */
import { z } from 'zod';

const MAX_PER_PAGE = 100;
const DEFAULT_PER_PAGE = 10;

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(MAX_PER_PAGE).default(DEFAULT_PER_PAGE),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
