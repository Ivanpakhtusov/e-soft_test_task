import 'dotenv/config';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

/** Убирает trailing slash — Origin в CORS должен совпадать с браузером. */
export function normalizeOrigin(url: string): string {
  return url.trim().replace(/\/+$/, '');
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';

const corsOrigin = normalizeOrigin(
  process.env.FRONTEND_URL ?? process.env.CORS_ORIGIN ?? 'http://localhost:5173',
);

/**
 * Production (Vercel + Render): Secure + SameSite=None для cross-origin cookie.
 * Development: Secure=false + SameSite=Lax (localhost).
 */
function resolveCookieSecure(): boolean {
  if (process.env.COOKIE_SECURE === 'true') return true;
  if (process.env.COOKIE_SECURE === 'false') return false;
  return isProduction;
}

function resolveCookieSameSite(): 'lax' | 'strict' | 'none' {
  const fromEnv = process.env.COOKIE_SAME_SITE?.toLowerCase();
  if (fromEnv === 'lax' || fromEnv === 'strict' || fromEnv === 'none') {
    return fromEnv;
  }
  return isProduction ? 'none' : 'lax';
}

const cookieSecure = resolveCookieSecure();
const cookieSameSite = resolveCookieSameSite();

if (isProduction && cookieSameSite === 'none' && !cookieSecure) {
  throw new Error('SameSite=None requires Secure=true in production');
}

export const env = {
  port: Number(process.env.PORT ?? 3001),
  nodeEnv,
  isProduction,
  jwtSecret: requireEnv('JWT_SECRET'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  corsOrigin,
  cookieSecure,
  cookieSameSite,
};
