import type { Request, Response, NextFunction } from 'express';
import { loginSchema } from './auth.schemas.js';
import * as authService from './auth.service.js';
import { COOKIE_NAME } from '../../middleware/auth.middleware.js';
import { getAccessTokenCookieOptions } from '../../shared/cookie.js';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = loginSchema.parse(req.body);
    const { user, token } = await authService.login(body.login, body.password);
    res.cookie(COOKIE_NAME, token, getAccessTokenCookieOptions());
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Необходима авторизация' });
      return;
    }
    const user = await authService.getMe(req.user.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie(COOKIE_NAME, getAccessTokenCookieOptions());
  res.json({ success: true });
}
