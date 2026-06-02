import type { User } from '../types/api';

export function formatUserName(user: Pick<User, 'firstName' | 'lastName' | 'middleName'>): string {
  const parts = [user.lastName, user.firstName];
  if (user.middleName) {
    parts.push(user.middleName);
  }
  return parts.join(' ');
}
