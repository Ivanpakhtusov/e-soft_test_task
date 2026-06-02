import type { Task, User } from '@prisma/client';

export type SafeUser = Omit<User, 'passwordHash'>;

export type TaskWithRelations = Task & {
  creator: SafeUser;
  assignee: SafeUser;
};

export type JwtPayload = {
  userId: string;
  login: string;
};

export type EditableTaskFields = {
  title: boolean;
  description: boolean;
  dueDate: boolean;
  priority: boolean;
  status: boolean;
  assigneeId: boolean;
};
