import { prisma } from '../../prisma/client.js';
import { NotFoundError } from '../../shared/errors.js';
import { getSubordinateIds } from '../../shared/access/user-hierarchy.js';
import { toSafeUser, formatUserName } from '../../shared/user.mapper.js';
import type { SafeUser } from '../../shared/types.js';

export type SubordinateOption = SafeUser & { fullName: string };

export async function getMe(userId: string): Promise<SafeUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError('Пользователь не найден');
  }
  return toSafeUser(user);
}

export async function getSubordinates(userId: string): Promise<SubordinateOption[]> {
  const subordinateIds = await getSubordinateIds(userId);

  const users = await prisma.user.findMany({
    where: { id: { in: [userId, ...subordinateIds] } },
    orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
  });

  return users.map((u) => ({
    ...toSafeUser(u),
    fullName: formatUserName(u),
  }));
}
