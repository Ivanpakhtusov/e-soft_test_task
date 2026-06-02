import 'dotenv/config';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';

const corsOrigin =
  process.env.FRONTEND_URL ?? process.env.CORS_ORIGIN ?? 'http://localhost:5173';

const cookieSecure =
  process.env.COOKIE_SECURE === 'true' ||
  (process.env.COOKIE_SECURE !== 'false' && isProduction);

const cookieSameSite =
  (process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none' | undefined) ??
  (cookieSecure && !corsOrigin.includes('localhost') ? 'none' : 'lax');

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
