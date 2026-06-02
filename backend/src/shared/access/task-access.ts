import type { Task } from '@prisma/client';
import type { EditableTaskFields } from '../types.js';

export async function getSubordinateIds(
  userId: string,
  fetchDirectSubordinates: (managerId: string) => Promise<{ id: string }[]>,
): Promise<string[]> {
  const result: string[] = [];
  const queue = [userId];

  while (queue.length > 0) {
    const managerId = queue.shift();
    if (!managerId) break;

    const subs = await fetchDirectSubordinates(managerId);
    for (const sub of subs) {
      result.push(sub.id);
      queue.push(sub.id);
    }
  }

  return result;
}

export function canViewTask(
  task: Pick<Task, 'assigneeId' | 'creatorId'>,
  userId: string,
  subordinateIds: string[],
): boolean {
  if (task.assigneeId === userId || task.creatorId === userId) {
    return true;
  }
  return (
    subordinateIds.includes(task.assigneeId) || subordinateIds.includes(task.creatorId)
  );
}

export function canAssignTo(
  assigneeId: string,
  userId: string,
  subordinateIds: string[],
): boolean {
  return assigneeId === userId || subordinateIds.includes(assigneeId);
}

export function getEditableFields(
  task: Pick<Task, 'creatorId' | 'assigneeId'>,
  userId: string,
  subordinateIds: string[],
  creatorIsUsersManager: boolean,
): EditableTaskFields {
  const isCreator = task.creatorId === userId;
  const isManagerOfAssignee = subordinateIds.includes(task.assigneeId);
  const isAssignee = task.assigneeId === userId;

  if (isCreator || isManagerOfAssignee) {
    return {
      title: true,
      description: true,
      dueDate: true,
      priority: true,
      status: true,
      assigneeId: true,
    };
  }

  if (isAssignee && creatorIsUsersManager) {
    return {
      title: false,
      description: false,
      dueDate: false,
      priority: false,
      status: true,
      assigneeId: false,
    };
  }

  return {
    title: false,
    description: false,
    dueDate: false,
    priority: false,
    status: false,
    assigneeId: false,
  };
}

export function canEditTask(
  editable: EditableTaskFields,
  patch: Partial<Record<keyof EditableTaskFields, unknown>>,
): boolean {
  const keys = Object.keys(patch) as (keyof EditableTaskFields)[];
  return keys.every((key) => {
    if (patch[key] === undefined) return true;
    return editable[key];
  });
}

export function canDeleteTask(
  task: Pick<Task, 'creatorId' | 'assigneeId'>,
  userId: string,
  subordinateIds: string[],
): boolean {
  return task.creatorId === userId || subordinateIds.includes(task.assigneeId);
}
