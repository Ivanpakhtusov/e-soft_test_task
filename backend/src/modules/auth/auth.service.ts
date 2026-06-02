import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { prisma } from '../../prisma/client.js';
import { AppError, UnauthorizedError } from '../../shared/errors.js';
import { env } from '../../shared/env.js';
import { toSafeUser } from '../../shared/user.mapper.js';
import type { JwtPayload, SafeUser } from '../../shared/types.js';

const LOGIN_NOT_FOUND = 'Пользователя с таким логином не существует';
const WRONG_PASSWORD = 'Пользователь ввёл неверный пароль';

/** Precomputed hash for timing-safe login when user is missing. */
const DUMMY_PASSWORD_HASH =
  '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW';

export async function login(
  loginName: string,
  password: string,
): Promise<{ user: SafeUser; token: string }> {
  const user = await prisma.user.findUnique({ where: { login: loginName } });

  if (!user) {
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
    throw new AppError(401, LOGIN_NOT_FOUND, 'LOGIN_NOT_FOUND');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, WRONG_PASSWORD, 'WRONG_PASSWORD');
  }

  const payload: JwtPayload = { userId: user.id, login: user.login };
  const token = jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as SignOptions['expiresIn'],
  });

  return { user: toSafeUser(user), token };
}

export async function getMe(userId: string): Promise<SafeUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new UnauthorizedError('Сессия недействительна');
  }
  return toSafeUser(user);
}
