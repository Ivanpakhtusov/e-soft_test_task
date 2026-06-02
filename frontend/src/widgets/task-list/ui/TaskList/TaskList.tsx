import { Card, Empty, Spin, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useMemo } from 'react';
import type { Task } from '@/shared/types/api';
import type { TaskGroup } from '@/shared/lib/task-grouping';
import {
  getTaskTitleColor,
  priorityColors,
  priorityLabels,
  statusColors,
  statusLabels,
} from '@/shared/lib/task-display';
import { formatUserName } from '@/shared/lib/user';
import styles from './TaskList.module.scss';

type Props = {
  groups: TaskGroup[];
  onTaskClick: (task: Task) => void;
  isMobile: boolean;
  openingTaskId?: string | null;
};

const columns: ColumnsType<Task> = [
  {
    title: 'Название',
    dataIndex: 'title',
    render: (title: string, record) => {
      const color = getTaskTitleColor(record);
      return <span className={`${styles.taskTitle} ${styles[color]}`}>{title}</span>;
    },
  },
  {
    title: 'Приоритет',
    dataIndex: 'priority',
    width: 130,
    render: (priority: Task['priority']) => (
      <Tag color={priorityColors[priority]}>{priorityLabels[priority]}</Tag>
    ),
  },
  {
    title: 'Срок',
    dataIndex: 'dueDate',
    width: 120,
    render: (date: string) => dayjs(date).format('DD.MM.YYYY'),
  },
  {
    title: 'Ответственный',
    dataIndex: 'assignee',
    width: 180,
    render: (_value: unknown, record: Task) => formatUserName(record.assignee),
  },
  {
    title: 'Статус',
    dataIndex: 'status',
    width: 140,
    render: (status: Task['status']) => (
      <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
    ),
  },
];

export function TaskList({ groups, onTaskClick, isMobile, openingTaskId }: Props) {
  const tableColumns = useMemo(() => columns, []);

  if (groups.every((g) => g.tasks.length === 0)) {
    return <Empty description="Задач пока нет" />;
  }

  return (
    <div className={styles.list}>
      {groups.map((group) => (
        <section key={group.key} className={styles.group}>
          <h3 className={styles.groupTitle}>{group.title}</h3>
          {isMobile ? (
            <div className={styles.cards}>
              {group.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  loading={openingTaskId === task.id}
                  onClick={() => onTaskClick(task)}
                />
              ))}
            </div>
          ) : (
            <Table
              rowKey="id"
              dataSource={group.tasks}
              pagination={false}
              size="middle"
              columns={tableColumns}
              onRow={(record) => ({
                onClick: () => onTaskClick(record),
                className: styles.row,
                tabIndex: 0,
                onKeyDown: (e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onTaskClick(record);
                  }
                },
              })}
            />
          )}
        </section>
      ))}
    </div>
  );
}

function TaskCard({
  task,
  onClick,
  loading,
}: {
  task: Task;
  onClick: () => void;
  loading: boolean;
}) {
  const color = getTaskTitleColor(task);
  return (
    <Card className={styles.card} size="small" onClick={onClick} hoverable>
      {loading ? (
        <div className={styles.cardLoading}>
          <Spin size="small" />
        </div>
      ) : (
        <>
          <div className={`${styles.taskTitle} ${styles[color]}`}>{task.title}</div>
          <div className={styles.meta}>
            <Tag color={priorityColors[task.priority]}>{priorityLabels[task.priority]}</Tag>
            <Tag color={statusColors[task.status]}>{statusLabels[task.status]}</Tag>
          </div>
          <div className={styles.details}>
            <span>{dayjs(task.dueDate).format('DD.MM.YYYY')}</span>
            <span>{formatUserName(task.assignee)}</span>
          </div>
        </>
      )}
    </Card>
  );
}
