import dayjs from 'dayjs';
import type { Task } from '../types/api';
import { formatUserName } from './user';

export type GroupMode = 'dueDate' | 'assignee' | 'none';

export type DueDateGroup = 'today' | 'week' | 'future';

export type TaskGroup = {
  key: string;
  title: string;
  tasks: Task[];
};

function sortByUpdatedDesc(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  );
}

function getDueDateGroup(dueDate: string): DueDateGroup {
  const due = dayjs(dueDate).startOf('day');
  const today = dayjs().startOf('day');
  const weekEnd = today.add(7, 'day');

  if (due.isSame(today) || due.isBefore(today)) {
    return 'today';
  }
  if (due.isBefore(weekEnd)) {
    return 'week';
  }
  return 'future';
}

const dueDateGroupTitles: Record<DueDateGroup, string> = {
  today: 'Сегодня',
  week: 'На неделю',
  future: 'На будущее',
};

const dueDateGroupOrder: DueDateGroup[] = ['today', 'week', 'future'];

export function groupTasks(tasks: Task[], mode: GroupMode): TaskGroup[] {
  const sorted = sortByUpdatedDesc(tasks);

  if (mode === 'none') {
    return [{ key: 'all', title: 'Все задачи', tasks: sorted }];
  }

  if (mode === 'assignee') {
    const map = new Map<string, Task[]>();
    for (const task of sorted) {
      const key = task.assigneeId;
      const list = map.get(key) ?? [];
      list.push(task);
      map.set(key, list);
    }
    return Array.from(map.entries())
      .map(([key, groupTasks]) => ({
        key,
        title: formatUserName(groupTasks[0].assignee),
        tasks: sortByUpdatedDesc(groupTasks),
      }))
      .sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  }

  const groups: Record<DueDateGroup, Task[]> = {
    today: [],
    week: [],
    future: [],
  };

  for (const task of sorted) {
    groups[getDueDateGroup(task.dueDate)].push(task);
  }

  return dueDateGroupOrder
    .filter((g) => groups[g].length > 0)
    .map((g) => ({
      key: g,
      title: dueDateGroupTitles[g],
      tasks: sortByUpdatedDesc(groups[g]),
    }));
}
