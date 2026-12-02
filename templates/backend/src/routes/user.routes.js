/**
 * Example of routes protected by a permission (Permission Based Access Control).
 * Only users whose role has "users.read" can list users.
 */
import { Router } from 'express';
import { PERMISSIONS } from '../constants/permissions.js';
import * as userController from '../controllers/user.controller.js';
import { authenticate } from '../middlewares/authenticate.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import { paginationSchema } from '../validators/common.validator.js';

export const userRouter = Router();

// Every route in this file requires a logged-in user
userRouter.use(authenticate);

userRouter.get('/', authorize(PERMISSIONS.USERS_READ), validate({ query: paginationSchema }), userController.listUsers);
