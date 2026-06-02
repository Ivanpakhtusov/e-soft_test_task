import type { TaskPriority, TaskStatus } from './enums';

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  middleName: string | null;
  login: string;
  managerId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UserOption = User & { fullName: string };

export type EditableTaskFields = {
  title: boolean;
  description: boolean;
  dueDate: boolean;
  priority: boolean;
  status: boolean;
  assigneeId: boolean;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  creatorId: string;
  assigneeId: string;
  createdAt: string;
  updatedAt: string;
  creator: User;
  assignee: User;
};

export type TaskDetail = Task & { editable?: EditableTaskFields };

export type ApiError = {
  message: string;
  code?: string;
};

export type LoginRequest = {
  login: string;
  password: string;
};

export type TaskFormValues = {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigneeId: string;
};
