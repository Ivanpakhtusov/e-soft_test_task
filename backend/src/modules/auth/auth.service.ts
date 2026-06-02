import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { prisma } from '../../prisma/client.js';
import { AppError } from '../../shared/errors.js';
import { env } from '../../shared/env.js';
import { toSafeUser } from '../../shared/user.mapper.js';
import type { JwtPayload, SafeUser } from '../../shared/types.js';

const LOGIN_NOT_FOUND = 'Пользователя с таким логином не существует';
const WRONG_PASSWORD = 'Пользователь ввёл неверный пароль';

export async function login(
  loginName: string,
  password: string,
): Promise<{ user: SafeUser; token: string }> {
  const user = await prisma.user.findUnique({ where: { login: loginName } });

  if (!user) {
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
    throw new AppError(401, LOGIN_NOT_FOUND, 'USER_NOT_FOUND');
  }
  return toSafeUser(user);
}
