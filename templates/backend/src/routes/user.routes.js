/**
 * Contoh route yang hanya boleh diakses ADMIN (RBAC).
 */
import { Router } from 'express';
import { ROLES } from '../constants/roles.js';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { paginationSchema } from '../validators/common.validator.js';

export const userRouter = Router();

// Semua route di file ini wajib login & role admin
userRouter.use(authenticate, authorize(ROLES.ADMIN));

userRouter.get('/', validate({ query: paginationSchema }), userController.listUsers);
