import type { Task } from '@prisma/client';
import type { EditableTaskFields } from '../types.js';

export function canViewTask(
  task: Pick<Task, 'assigneeId'>,
  userId: string,
  subordinateIds: string[],
): boolean {
  return task.assigneeId === userId || subordinateIds.includes(task.assigneeId);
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

export function hasAnyEditableField(editable: EditableTaskFields): boolean {
  return Object.values(editable).some(Boolean);
}

export function canEditTask(
  editable: EditableTaskFields,
  patch: Partial<Record<keyof EditableTaskFields, unknown>>,
): boolean {
  const keys = Object.keys(patch) as (keyof EditableTaskFields)[];
  if (keys.length === 0) {
    return false;
  }
  return keys.every((key) => editable[key]);
}

export function canDeleteTask(
  task: Pick<Task, 'creatorId' | 'assigneeId'>,
  userId: string,
  subordinateIds: string[],
): boolean {
  return task.creatorId === userId || subordinateIds.includes(task.assigneeId);
}
