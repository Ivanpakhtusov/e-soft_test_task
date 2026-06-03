import type { ApiError } from '../types/api';
import { tokenStorage } from './token-storage';

/**
 * Пустой baseUrl — запросы на тот же origin (Vercel proxy /api → Render).
 * Иначе — прямой URL backend; auth через Bearer token (sessionStorage).
 */
const baseUrl = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const token = tokenStorage.get();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json().catch(() => ({}))) as T & ApiError;

  if (!response.ok) {
    if (response.status === 401) {
      tokenStorage.clear();
    }
    throw new ApiClientError(
      (data as ApiError).message ?? 'Ошибка запроса',
      response.status,
      (data as ApiError).code,
    );
  }

  return data;
}
