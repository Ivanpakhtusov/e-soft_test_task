import { z } from 'zod';

const priorityEnum = z.enum(['HIGH', 'MEDIUM', 'LOW']);
const statusEnum = z.enum(['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED']);

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Название обязательно'),
  description: z.string().optional().default(''),
  dueDate: z.coerce.date({ required_error: 'Дата завершения обязательна' }),
  priority: priorityEnum,
  status: statusEnum,
  assigneeId: z.string().uuid('Выберите ответственного'),
});

export const updateTaskSchema = z
  .object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    dueDate: z.coerce.date().optional(),
    priority: priorityEnum.optional(),
    status: statusEnum.optional(),
    assigneeId: z.string().uuid().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Нет полей для обновления',
  });
