import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Layout, Radio, Spin, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { AppHeader } from '@/widgets/app-header/ui/AppHeader/AppHeader';
import { TaskList } from '@/widgets/task-list/ui/TaskList/TaskList';
import { TaskFormModal } from '@/features/task-form/ui/TaskFormModal/TaskFormModal';
import { useAuth } from '@/features/auth/model/useAuth';
import { taskApi } from '@/entities/task/api';
import { userApi } from '@/entities/user/api';
import type { EditableTaskFields, Task } from '@/shared/types/api';
import type { TaskFormSchema } from '@/features/task-form/model/task-form.schema';
import { groupTasks, type GroupMode } from '@/shared/lib/task-grouping';
import styles from './TasksPage.module.scss';

const { Content } = Layout;

export function TasksPage() {
  const { user, logout, isLoggingOut } = useAuth();
  const queryClient = useQueryClient();
  const [groupMode, setGroupMode] = useState<GroupMode>('dueDate');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editable, setEditable] = useState<EditableTaskFields | null>(null);
  const [isMobile] = useState(() => window.matchMedia('(max-width: 768px)').matches);

  const tasksQuery = useQuery({
    queryKey: ['tasks'],
    queryFn: taskApi.list,
  });

  const assigneesQuery = useQuery({
    queryKey: ['subordinates'],
    queryFn: userApi.subordinates,
  });

  const saveMutation = useMutation({
    mutationFn: async ({ id, data }: { id?: string; data: TaskFormSchema }) => {
      if (id) {
        return taskApi.update(id, data);
      }
      return taskApi.create(data);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setModalOpen(false);
      setSelectedTask(null);
      message.success('Задача сохранена');
    },
    onError: (err: Error) => {
      message.error(err.message);
    },
  });

  const handleOpenCreate = () => {
    setSelectedTask(null);
    setEditable(null);
    setModalOpen(true);
  };

  const handleOpenEdit = async (task: Task) => {
    try {
      const { task: detail } = await taskApi.get(task.id);
      setSelectedTask(detail);
      setEditable(detail.editable ?? null);
      setModalOpen(true);
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Не удалось загрузить задачу');
    }
  };

  if (!user) return null;

  const tasks = tasksQuery.data?.tasks ?? [];
  const groups = groupTasks(tasks, groupMode);

  return (
    <Layout className={styles.layout}>
      <AppHeader user={user} onLogout={() => void logout()} isLoggingOut={isLoggingOut} />
      <Content className={styles.content}>
        <div className={styles.toolbar}>
          <Radio.Group
            value={groupMode}
            onChange={(e) => setGroupMode(e.target.value as GroupMode)}
            optionType="button"
            buttonStyle="solid"
          >
            <Radio.Button value="dueDate">По дате</Radio.Button>
            <Radio.Button value="assignee">По ответственным</Radio.Button>
            <Radio.Button value="none">Без группировки</Radio.Button>
          </Radio.Group>

          <Button type="primary" icon={<PlusOutlined />} onClick={handleOpenCreate}>
            Новая задача
          </Button>
        </div>

        {tasksQuery.isError && (
          <Alert
            type="error"
            message="Не удалось загрузить задачи"
            description={tasksQuery.error.message}
            showIcon
            className={styles.alert}
          />
        )}

        {tasksQuery.isLoading ? (
          <div className={styles.loading}>
            <Spin size="large" />
          </div>
        ) : (
          <TaskList groups={groups} onTaskClick={(t) => void handleOpenEdit(t)} isMobile={isMobile} />
        )}

        <TaskFormModal
          open={modalOpen}
          task={selectedTask}
          editable={editable}
          assigneeOptions={assigneesQuery.data?.users ?? []}
          onClose={() => {
            setModalOpen(false);
            setSelectedTask(null);
          }}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync({
              id: selectedTask?.id,
              data: values,
            });
          }}
          isSubmitting={saveMutation.isPending}
        />
      </Content>
    </Layout>
  );
}
