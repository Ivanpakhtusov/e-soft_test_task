import { Router } from 'express';
import * as authController from './auth.controller.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { loginRateLimit } from '../../middleware/login-rate-limit.js';

export const authRouter = Router();

authRouter.post('/login', loginRateLimit, authController.login);
authRouter.get('/me', authMiddleware, authController.me);
authRouter.post('/logout', authController.logout);
