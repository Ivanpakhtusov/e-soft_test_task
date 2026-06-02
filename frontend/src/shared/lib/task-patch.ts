import type { EditableTaskFields } from '../types/api';
import type { TaskFormSchema } from '@/features/task-form/model/task-form.schema';

export function buildTaskPayload(
  values: TaskFormSchema,
  editable: EditableTaskFields | null,
  isCreate: boolean,
): TaskFormSchema | Partial<TaskFormSchema> {
  if (isCreate) {
    return values;
  }

  const fields = editable ?? {
    title: false,
    description: false,
    dueDate: false,
    priority: false,
    status: false,
    assigneeId: false,
  };

  const patch: Partial<TaskFormSchema> = {};

  if (fields.title) patch.title = values.title;
  if (fields.description) patch.description = values.description;
  if (fields.dueDate) patch.dueDate = values.dueDate;
  if (fields.priority) patch.priority = values.priority;
  if (fields.status) patch.status = values.status;
  if (fields.assigneeId) patch.assigneeId = values.assigneeId;

  return patch;
}

export function hasEditableFields(editable: EditableTaskFields | null): boolean {
  if (!editable) return true;
  return Object.values(editable).some(Boolean);
}
