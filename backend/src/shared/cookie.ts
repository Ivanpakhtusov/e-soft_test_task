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

/** Для clearCookie нужны те же secure/sameSite/path, без maxAge. */
export function getClearAccessTokenCookieOptions(): CookieOptions {
  const { httpOnly, secure, sameSite, path } = getAccessTokenCookieOptions();
  return { httpOnly, secure, sameSite, path };
}
