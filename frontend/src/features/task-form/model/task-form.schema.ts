import { z } from 'zod';
import { TASK_PRIORITIES, TASK_STATUSES } from '@/shared/types/enums';

export const taskFormSchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  description: z.string(),
  dueDate: z.string().min(1, 'Дата завершения обязательна'),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW'] as const, {
    required_error: 'Приоритет обязателен',
  }),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'] as const, {
    required_error: 'Статус обязателен',
  }),
  assigneeId: z.string().min(1, 'Выберите ответственного'),
});

export type TaskFormSchema = z.infer<typeof taskFormSchema>;

export { TASK_PRIORITIES, TASK_STATUSES };
