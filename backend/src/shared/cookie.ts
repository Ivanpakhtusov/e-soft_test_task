import type { CookieOptions } from 'express';
import { env } from './env.js';

export const ACCESS_TOKEN_COOKIE = 'access_token';

export function getAccessTokenCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}
