import { apiFetch } from '@/shared/api/client';
import type { LoginRequest, User } from '@/shared/types/api';

export type LoginResponse = {
  user: User;
  token: string;
};

export const authApi = {
  login: (data: LoginRequest) =>
    apiFetch<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  me: () => apiFetch<{ user: User }>('/api/auth/me'),
  logout: () =>
    apiFetch<{ success: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),
};
