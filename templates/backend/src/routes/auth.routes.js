/**
 * ROUTES = daftar URL + urutan middleware + controller yang dipanggil.
 * Dibaca dari kiri ke kanan: rate limit -> validasi -> controller.
 */
import { Router } from 'express';
import { authRateLimiter } from '../config/rate-limit.js';
import * as authController from '../controllers/auth.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { validate } from '../middlewares/validate.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

export const authRouter = Router();

authRouter.post('/register', authRateLimiter, validate({ body: registerSchema }), authController.register);
authRouter.post('/login', authRateLimiter, validate({ body: loginSchema }), authController.login);
authRouter.post('/refresh', authController.refresh);
authRouter.post('/logout', authController.logout);
authRouter.get('/me', authenticate, authController.getMe);
