import { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, DatePicker, Form, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { taskFormSchema, type TaskFormSchema } from '../../model/task-form.schema';
import type { EditableTaskFields, Task, UserOption } from '@/shared/types/api';
import { priorityLabels, statusLabels } from '@/shared/lib/task-display';
import { hasEditableFields } from '@/shared/lib/task-patch';
import { TASK_PRIORITIES, TASK_STATUSES } from '@/shared/types/enums';

type Props = {
  open: boolean;
  task: Task | null;
  editable: EditableTaskFields | null;
  canDelete: boolean;
  assigneeOptions: UserOption[];
  assigneesLoading: boolean;
  onClose: () => void;
  onSubmit: (values: TaskFormSchema) => Promise<void>;
  onDelete?: () => Promise<void>;
  isSubmitting: boolean;
  isDeleting: boolean;
};

const defaultEditable: EditableTaskFields = {
  title: true,
  description: true,
  dueDate: true,
  priority: true,
  status: true,
  assigneeId: true,
};

export function TaskFormModal({
  open,
  task,
  editable,
  canDelete,
  assigneeOptions,
  assigneesLoading,
  onClose,
  onSubmit,
  onDelete,
  isSubmitting,
  isDeleting,
}: Props) {
  const fields = editable ?? defaultEditable;
  const isEdit = !!task;
  const canSave = hasEditableFields(isEdit ? editable : defaultEditable);
  const isReadOnly = isEdit && !canSave;

  const defaultAssigneeId = useMemo(
    () => assigneeOptions[0]?.id ?? '',
    [assigneeOptions],
  );

  const { control, handleSubmit, reset } = useForm<TaskFormSchema>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      dueDate: dayjs().format('YYYY-MM-DD'),
      priority: 'MEDIUM',
      status: 'TODO',
      assigneeId: '',
    },
  });

  useEffect(() => {
    if (!open) return;

    if (task) {
      reset({
        title: task.title,
        description: task.description,
        dueDate: dayjs(task.dueDate).format('YYYY-MM-DD'),
        priority: task.priority,
        status: task.status,
        assigneeId: task.assigneeId,
      });
    } else if (!assigneesLoading && defaultAssigneeId) {
      reset({
        title: '',
        description: '',
        dueDate: dayjs().format('YYYY-MM-DD'),
        priority: 'MEDIUM',
        status: 'TODO',
        assigneeId: defaultAssigneeId,
      });
    }
  }, [open, task, assigneesLoading, defaultAssigneeId, reset]);

  const title = isReadOnly
    ? 'Просмотр задачи'
    : isEdit
      ? 'Редактирование задачи'
      : 'Новая задача';

  return (
    <Modal
      title={title}
      open={open}
      onCancel={onClose}
      onOk={canSave ? handleSubmit(onSubmit) : undefined}
      okText={isEdit ? 'Сохранить' : 'Создать'}
      okButtonProps={{ disabled: !canSave || assigneesLoading }}
      cancelText="Закрыть"
      confirmLoading={isSubmitting}
      width={560}
      destroyOnClose
      footer={(_, { CancelBtn, OkBtn }) => (
        <>
          {isEdit && canDelete && onDelete && (
            <Button
              danger
              style={{ float: 'left' }}
              loading={isDeleting}
              disabled={isSubmitting}
              onClick={() => void onDelete()}
            >
              Удалить
            </Button>
          )}
          <CancelBtn />
          {canSave && <OkBtn />}
        </>
      )}
    >
      <Form layout="vertical">
        <Controller
          name="title"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Название"
              required
              validateStatus={fieldState.error ? 'error' : ''}
              help={fieldState.error?.message}
            >
              <Input {...field} disabled={!fields.title} />
            </Form.Item>
          )}
        />

        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <Form.Item label="Описание">
              <Input.TextArea {...field} rows={3} disabled={!fields.description} />
            </Form.Item>
          )}
        />

        <Controller
          name="dueDate"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Дата завершения"
              required
              validateStatus={fieldState.error ? 'error' : ''}
              help={fieldState.error?.message}
            >
              <DatePicker
                style={{ width: '100%' }}
                format="DD.MM.YYYY"
                disabled={!fields.dueDate}
                value={field.value ? dayjs(field.value) : null}
                onChange={(date) => field.onChange(date ? date.format('YYYY-MM-DD') : '')}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="priority"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Приоритет"
              required
              validateStatus={fieldState.error ? 'error' : ''}
              help={fieldState.error?.message}
            >
              <Select
                {...field}
                disabled={!fields.priority}
                options={TASK_PRIORITIES.map((p) => ({
                  value: p,
                  label: priorityLabels[p],
                }))}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="status"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Статус"
              required
              validateStatus={fieldState.error ? 'error' : ''}
              help={fieldState.error?.message}
            >
              <Select
                {...field}
                disabled={!fields.status}
                options={TASK_STATUSES.map((s) => ({
                  value: s,
                  label: statusLabels[s],
                }))}
              />
            </Form.Item>
          )}
        />

        <Controller
          name="assigneeId"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Ответственный"
              required
              validateStatus={fieldState.error ? 'error' : ''}
              help={fieldState.error?.message}
            >
              <Select
                {...field}
                loading={assigneesLoading}
                disabled={!fields.assigneeId || assigneesLoading}
                options={assigneeOptions.map((u) => ({
                  value: u.id,
                  label: u.fullName,
                }))}
              />
            </Form.Item>
          )}
        />
      </Form>
    </Modal>
  );
}
