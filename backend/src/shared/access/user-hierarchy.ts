import { prisma } from '../../prisma/client.js';

const MAX_HIERARCHY_DEPTH = 64;

/** Single-query subordinate tree (BFS in memory). */
export async function getSubordinateIds(userId: string): Promise<string[]> {
  const users = await prisma.user.findMany({
    select: { id: true, managerId: true },
  });

  const childrenByManager = new Map<string, string[]>();
  for (const user of users) {
    if (!user.managerId) continue;
    const list = childrenByManager.get(user.managerId) ?? [];
    list.push(user.id);
    childrenByManager.set(user.managerId, list);
  }

  const result: string[] = [];
  const queue = [userId];
  const visited = new Set<string>([userId]);
  let depth = 0;

  while (queue.length > 0 && depth < MAX_HIERARCHY_DEPTH) {
    const levelSize = queue.length;
    for (let i = 0; i < levelSize; i++) {
      const managerId = queue.shift();
      if (!managerId) continue;

      for (const subId of childrenByManager.get(managerId) ?? []) {
        if (visited.has(subId)) continue;
        visited.add(subId);
        result.push(subId);
        queue.push(subId);
      }
    }
    depth += 1;
  }

  return result;
}

export async function isManagerOfUser(
  managerCandidateId: string,
  userId: string,
): Promise<boolean> {
  const users = await prisma.user.findMany({
    select: { id: true, managerId: true },
  });

  const managerByUser = new Map(users.map((u) => [u.id, u.managerId]));
  const visited = new Set<string>();
  let currentId: string | null | undefined = userId;

  for (let depth = 0; depth < MAX_HIERARCHY_DEPTH; depth++) {
    const managerId = managerByUser.get(currentId ?? '');
    if (!managerId) return false;
    if (managerId === managerCandidateId) return true;
    if (visited.has(managerId)) return false;
    visited.add(managerId);
    currentId = managerId;
  }

  return false;
}
