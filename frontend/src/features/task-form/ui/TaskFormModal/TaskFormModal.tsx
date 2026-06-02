import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DatePicker, Form, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { taskFormSchema, type TaskFormSchema } from '../../model/task-form.schema';
import type { EditableTaskFields, Task, UserOption } from '@/shared/types/api';
import { priorityLabels, statusLabels } from '@/shared/lib/task-display';
import { TASK_PRIORITIES, TASK_STATUSES } from '@/shared/types/enums';

type Props = {
  open: boolean;
  task: Task | null;
  editable: EditableTaskFields | null;
  assigneeOptions: UserOption[];
  onClose: () => void;
  onSubmit: (values: TaskFormSchema) => Promise<void>;
  isSubmitting: boolean;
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
  assigneeOptions,
  onClose,
  onSubmit,
  isSubmitting,
}: Props) {
  const fields = editable ?? defaultEditable;
  const isEdit = !!task;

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
    } else {
      reset({
        title: '',
        description: '',
        dueDate: dayjs().format('YYYY-MM-DD'),
        priority: 'MEDIUM',
        status: 'TODO',
        assigneeId: assigneeOptions[0]?.id ?? '',
      });
    }
  }, [open, task, assigneeOptions, reset]);

  return (
    <Modal
      title={isEdit ? 'Редактирование задачи' : 'Новая задача'}
      open={open}
      onCancel={onClose}
      onOk={handleSubmit(onSubmit)}
      okText={isEdit ? 'Сохранить' : 'Создать'}
      cancelText="Отмена"
      confirmLoading={isSubmitting}
      width={560}
      destroyOnClose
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
                disabled={!fields.assigneeId}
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
