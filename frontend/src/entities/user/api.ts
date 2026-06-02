import { apiFetch } from '@/shared/api/client';
import type { User, UserOption } from '@/shared/types/api';

export const userApi = {
  me: () => apiFetch<{ user: User }>('/api/users/me'),
  subordinates: () => apiFetch<{ users: UserOption[] }>('/api/users/subordinates'),
};
