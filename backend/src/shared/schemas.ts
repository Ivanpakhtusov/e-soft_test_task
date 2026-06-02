import { z } from 'zod';

export const idParamSchema = z.object({
  id: z.string().uuid('Некорректный идентификатор'),
});

export const jwtPayloadSchema = z.object({
  userId: z.string().uuid(),
  login: z.string().min(1),
});
