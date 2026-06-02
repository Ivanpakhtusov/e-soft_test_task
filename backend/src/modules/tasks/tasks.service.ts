import type { Prisma, Task, User } from '@prisma/client';
import { prisma } from '../../prisma/client.js';
import {
  canAssignTo,
  canDeleteTask,
  canEditTask,
  canViewTask,
  getEditableFields,
} from '../../shared/access/task-access.js';
import { getSubordinateIds, isManagerOfUser } from '../../shared/access/user-hierarchy.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors.js';
import { toSafeUser } from '../../shared/user.mapper.js';
import type { EditableTaskFields, TaskWithRelations } from '../../shared/types.js';
import type { createTaskSchema, updateTaskSchema } from './tasks.schemas.js';
import type { z } from 'zod';

const userInclude = {
  creator: true,
  assignee: true,
} satisfies Prisma.TaskInclude;

type TaskWithUsers = Task & { creator: User; assignee: User };

function mapTask(task: TaskWithUsers): TaskWithRelations {
  const { creator, assignee, ...rest } = task;
  return {
    ...rest,
    creator: toSafeUser(creator),
    assignee: toSafeUser(assignee),
  };
}

type TaskAccessMeta = {
  subordinateIds: string[];
  editable: EditableTaskFields;
  canDelete: boolean;
};

async function buildAccessMeta(userId: string, task: Task): Promise<TaskAccessMeta> {
  const subordinateIds = await getSubordinateIds(userId);
  const creatorIsUsersManager = await isManagerOfUser(task.creatorId, userId);
  const editable = getEditableFields(task, userId, subordinateIds, creatorIsUsersManager);
  const canDelete = canDeleteTask(task, userId, subordinateIds);

  return { subordinateIds, editable, canDelete };
}

export async function listTasks(userId: string): Promise<TaskWithRelations[]> {
  const subordinateIds = await getSubordinateIds(userId);

  const tasks = await prisma.task.findMany({
    where: {
      OR: [{ assigneeId: userId }, { assigneeId: { in: subordinateIds } }],
    },
    include: userInclude,
    orderBy: { updatedAt: 'desc' },
  });

  return tasks.map((t) => mapTask(t));
}

export async function getTaskById(
  userId: string,
  taskId: string,
): Promise<TaskWithRelations & { editable: EditableTaskFields; canDelete: boolean }> {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: userInclude,
  });

  if (!task) {
    throw new NotFoundError('Задача не найдена');
  }

  const { subordinateIds, editable, canDelete } = await buildAccessMeta(userId, task);

  if (!canViewTask(task, userId, subordinateIds)) {
    throw new ForbiddenError('Нет доступа к этой задаче');
  }

  return { ...mapTask(task), editable, canDelete };
}

export async function createTask(
  userId: string,
  data: z.infer<typeof createTaskSchema>,
): Promise<TaskWithRelations> {
  const subordinateIds = await getSubordinateIds(userId);

  if (!canAssignTo(data.assigneeId, userId, subordinateIds)) {
    throw new ForbiddenError('Нельзя назначить задачу на пользователя вне вашей иерархии');
  }

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description ?? '',
      dueDate: data.dueDate,
      priority: data.priority,
      status: data.status,
      creatorId: userId,
      assigneeId: data.assigneeId,
    },
    include: userInclude,
  });

  return mapTask(task);
}

export async function updateTask(
  userId: string,
  taskId: string,
  data: z.infer<typeof updateTaskSchema>,
): Promise<TaskWithRelations & { editable: EditableTaskFields; canDelete: boolean }> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new NotFoundError('Задача не найдена');
  }

  const { subordinateIds, editable } = await buildAccessMeta(userId, task);

  if (!canViewTask(task, userId, subordinateIds)) {
    throw new ForbiddenError('Нет доступа к этой задаче');
  }

  if (!canEditTask(editable, data)) {
    throw new ForbiddenError('Недостаточно прав для изменения указанных полей');
  }

  if (data.assigneeId && !canAssignTo(data.assigneeId, userId, subordinateIds)) {
    throw new ForbiddenError('Нельзя назначить задачу на пользователя вне вашей иерархии');
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data,
    include: userInclude,
  });

  const meta = await buildAccessMeta(userId, updated);
  return { ...mapTask(updated), editable: meta.editable, canDelete: meta.canDelete };
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new NotFoundError('Задача не найдена');
  }

  const subordinateIds = await getSubordinateIds(userId);

  if (!canDeleteTask(task, userId, subordinateIds)) {
    throw new ForbiddenError('Недостаточно прав для удаления задачи');
  }

  await prisma.task.delete({ where: { id: taskId } });
}
