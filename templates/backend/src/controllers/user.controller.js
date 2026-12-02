import * as userService from '../services/user.service.js';
import { sendSuccess } from '../utils/response.js';

export async function listUsers(req, res) {
  const { users, meta } = await userService.listUsers(req.validated.query);
  sendSuccess(res, { data: users, meta });
}
