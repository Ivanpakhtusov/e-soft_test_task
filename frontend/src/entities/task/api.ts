import { apiFetch } from '@/shared/api/client';
import type { Task, TaskDetail, TaskFormValues } from '@/shared/types/api';

export const taskApi = {
  list: () => apiFetch<{ tasks: Task[] }>('/api/tasks'),
  get: (id: string) => apiFetch<{ task: TaskDetail }>(`/api/tasks/${id}`),
  create: (data: TaskFormValues) =>
    apiFetch<{ task: Task }>('/api/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<TaskFormValues>) =>
    apiFetch<{ task: TaskDetail }>(`/api/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    apiFetch<void>(`/api/tasks/${id}`, {
      method: 'DELETE',
    }),
};
