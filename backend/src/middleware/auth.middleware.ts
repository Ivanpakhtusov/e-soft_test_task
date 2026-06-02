import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../shared/errors.js';
import { env } from '../shared/env.js';
import { jwtPayloadSchema } from '../shared/schemas.js';

export const COOKIE_NAME = 'access_token';

export function getTokenFromRequest(req: Request): string | null {
  const cookieToken = req.cookies?.[COOKIE_NAME] as string | undefined;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  return null;
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const token = getTokenFromRequest(req);
  if (!token) {
    next(new UnauthorizedError());
    return;
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const parsed = jwtPayloadSchema.safeParse(decoded);
    if (!parsed.success) {
      next(new UnauthorizedError('Сессия истекла или недействительна'));
      return;
    }
    req.user = parsed.data;
    next();
  } catch {
    next(new UnauthorizedError('Сессия истекла или недействительна'));
  }
}
