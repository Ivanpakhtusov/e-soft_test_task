import type { User } from '@prisma/client';
import { prisma } from '../../prisma/client.js';

export async function isManagerOfUser(
  managerCandidateId: string,
  userId: string,
): Promise<boolean> {
  let current = await prisma.user.findUnique({
    where: { id: userId },
    select: { managerId: true },
  });

  while (current?.managerId) {
    if (current.managerId === managerCandidateId) {
      return true;
    }
    current = await prisma.user.findUnique({
      where: { id: current.managerId },
      select: { managerId: true },
    });
  }

  return false;
}

export async function fetchDirectSubordinates(managerId: string): Promise<Pick<User, 'id'>[]> {
  return prisma.user.findMany({
    where: { managerId },
    select: { id: true },
  });
}
