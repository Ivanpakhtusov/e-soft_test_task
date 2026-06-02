import { z } from 'zod';

export const taskFormSchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  description: z.string(),
  dueDate: z.string().min(1, 'Дата завершения обязательна'),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED']),
  assigneeId: z.string().uuid('Выберите ответственного'),
});

export type TaskFormSchema = z.infer<typeof taskFormSchema>;
