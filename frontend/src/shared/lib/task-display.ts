import dayjs from 'dayjs';
import type { Task } from '../types/api';
import type { TaskPriority, TaskStatus } from '../types/enums';

export type TitleColor = 'red' | 'green' | 'gray';

export function getTaskTitleColor(task: Pick<Task, 'dueDate' | 'status'>): TitleColor {
  if (task.status === 'DONE') return 'green';
  const due = dayjs(task.dueDate).startOf('day');
  const today = dayjs().startOf('day');
  if (task.status !== 'CANCELLED' && due.isBefore(today)) {
    return 'red';
  }
  return 'gray';
}

export const priorityLabels: Record<TaskPriority, string> = {
  HIGH: 'Высокий',
  MEDIUM: 'Средний',
  LOW: 'Низкий',
};

export const statusLabels: Record<TaskStatus, string> = {
  TODO: 'К выполнению',
  IN_PROGRESS: 'В работе',
  DONE: 'Выполнена',
  CANCELLED: 'Отменена',
};

export const priorityColors: Record<TaskPriority, string> = {
  HIGH: 'red',
  MEDIUM: 'orange',
  LOW: 'blue',
};

export const statusColors: Record<TaskStatus, string> = {
  TODO: 'default',
  IN_PROGRESS: 'processing',
  DONE: 'success',
  CANCELLED: 'warning',
};
