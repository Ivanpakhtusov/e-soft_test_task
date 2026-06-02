import type { User } from '@prisma/client';
import type { SafeUser } from './types.js';

export function toSafeUser(user: User): SafeUser {
  const { passwordHash: _, ...safe } = user;
  return safe;
}

export function formatUserName(user: Pick<User, 'firstName' | 'lastName' | 'middleName'>): string {
  const parts = [user.lastName, user.firstName];
  if (user.middleName) {
    parts.push(user.middleName);
  }
  return parts.join(' ');
}
