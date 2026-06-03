import type { ApiError } from '../types/api';

/**
 * Пустой baseUrl — запросы на тот же origin (Vercel proxy /api → Render).
 * Иначе — прямой URL backend (нужны SameSite=None + credentials на Render).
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

  const response = await fetch(url, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = (await response.json().catch(() => ({}))) as T & ApiError;

  if (!response.ok) {
    throw new ApiClientError(
      (data as ApiError).message ?? 'Ошибка запроса',
      response.status,
      (data as ApiError).code,
    );
  }

  return data;
}
