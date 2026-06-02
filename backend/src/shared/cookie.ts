import type { CookieOptions } from 'express';
import { env } from './env.js';
import { jwtExpiresInToMs } from './jwt-expiry.js';

export const ACCESS_TOKEN_COOKIE = 'access_token';

export function getAccessTokenCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.cookieSameSite,
    maxAge: jwtExpiresInToMs(env.jwtExpiresIn),
    path: '/',
  };
}
