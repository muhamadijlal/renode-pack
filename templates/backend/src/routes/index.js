/**
 * Daftar SEMUA router. Module baru cukup didaftarkan di sini.
 * Semua otomatis berawalan /api (diatur di app.js).
 */
import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { userRouter } from './user.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (req, res) => res.json({ success: true, message: 'OK' }));

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
