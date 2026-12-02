/**
 * Registers ALL routers. A new module only needs to be added here.
 * Every path is automatically prefixed with /api (see app.js).
 */
import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { userRouter } from './user.routes.js';

export const apiRouter = Router();

apiRouter.get('/health', (req, res) => res.json({ success: true, message: 'OK' }));

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', userRouter);
