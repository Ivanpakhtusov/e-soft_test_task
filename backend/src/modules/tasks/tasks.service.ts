import type { Prisma, Task } from '@prisma/client';
import { prisma } from '../../prisma/client.js';
import {
  canAssignTo,
  canDeleteTask,
  canEditTask,
  canViewTask,
  getEditableFields,
  getSubordinateIds,
} from '../../shared/access/task-access.js';
import {
  fetchDirectSubordinates,
  isManagerOfUser,
} from '../../shared/access/user-hierarchy.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors.js';
import { toSafeUser } from '../../shared/user.mapper.js';
import type { EditableTaskFields, TaskWithRelations } from '../../shared/types.js';
import type { createTaskSchema, updateTaskSchema } from './tasks.schemas.js';
import type { z } from 'zod';

const userInclude = {
  creator: true,
  assignee: true,
} satisfies Prisma.TaskInclude;

function mapTask(
  task: Task & { creator: import('@prisma/client').User; assignee: import('@prisma/client').User },
): TaskWithRelations {
  const { creator, assignee, ...rest } = task;
  return {
    ...rest,
    creator: toSafeUser(creator),
    assignee: toSafeUser(assignee),
  };
}

async function getSubordinateIdsFor(userId: string): Promise<string[]> {
  return getSubordinateIds(userId, fetchDirectSubordinates);
}

async function buildAccessContext(userId: string, task: Task) {
  const subordinateIds = await getSubordinateIdsFor(userId);
  const creatorIsUsersManager = await isManagerOfUser(task.creatorId, userId);
  const editable = getEditableFields(task, userId, subordinateIds, creatorIsUsersManager);
  return { subordinateIds, editable, creatorIsUsersManager };
}

export async function listTasks(userId: string): Promise<TaskWithRelations[]> {
  const subordinateIds = await getSubordinateIdsFor(userId);

  const tasks = await prisma.task.findMany({
    where: {
      OR: [
        { assigneeId: userId },
        { creatorId: userId },
        { assigneeId: { in: subordinateIds } },
        { creatorId: { in: subordinateIds } },
      ],
    },
    include: userInclude,
    orderBy: { updatedAt: 'desc' },
  });

  return tasks.map((t) => mapTask(t));
}

export async function getTaskById(
  userId: string,
  taskId: string,
): Promise<TaskWithRelations & { editable: EditableTaskFields }> {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: userInclude,
  });

  if (!task) {
    throw new NotFoundError('Задача не найдена');
  }

  const { subordinateIds, editable } = await buildAccessContext(userId, task);

  if (!canViewTask(task, userId, subordinateIds)) {
    throw new ForbiddenError('Нет доступа к этой задаче');
  }

  return { ...mapTask(task), editable };
}

export async function createTask(
  userId: string,
  data: z.infer<typeof createTaskSchema>,
): Promise<TaskWithRelations> {
  const subordinateIds = await getSubordinateIdsFor(userId);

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
): Promise<TaskWithRelations & { editable: EditableTaskFields }> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new NotFoundError('Задача не найдена');
  }

  const { subordinateIds, editable } = await buildAccessContext(userId, task);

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

  const refreshed = await buildAccessContext(userId, updated);
  return { ...mapTask(updated), editable: refreshed.editable };
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) {
    throw new NotFoundError('Задача не найдена');
  }

  const subordinateIds = await getSubordinateIdsFor(userId);

  if (!canDeleteTask(task, userId, subordinateIds)) {
    throw new ForbiddenError('Недостаточно прав для удаления задачи');
  }

  await prisma.task.delete({ where: { id: taskId } });
}
