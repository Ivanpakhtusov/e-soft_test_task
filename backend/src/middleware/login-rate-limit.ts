import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../shared/errors.js';

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 20;

export function loginRateLimit(req: Request, _res: Response, next: NextFunction): void {
  const key = req.ip ?? req.socket.remoteAddress ?? 'unknown';
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }

  if (bucket.count >= MAX_ATTEMPTS) {
    next(new AppError(429, 'Слишком много попыток входа. Попробуйте позже.', 'RATE_LIMIT'));
    return;
  }

  bucket.count += 1;
  next();
}
