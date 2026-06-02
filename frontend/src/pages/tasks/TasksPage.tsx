import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Layout, Modal, Radio, Spin, message } from 'antd';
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
import { buildTaskPayload } from '@/shared/lib/task-patch';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import styles from './TasksPage.module.scss';

const { Content } = Layout;

export function TasksPage() {
  const { user, logout, isLoggingOut } = useAuth();
  const queryClient = useQueryClient();
  const isMobile = useMediaQuery('(max-width: 768px)');
  const [groupMode, setGroupMode] = useState<GroupMode>('dueDate');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editable, setEditable] = useState<EditableTaskFields | null>(null);
  const [canDelete, setCanDelete] = useState(false);
  const [openingTaskId, setOpeningTaskId] = useState<string | null>(null);

  const tasksQuery = useQuery({
    queryKey: ['tasks'],
    queryFn: taskApi.list,
    retry: 1,
  });

  const assigneesQuery = useQuery({
    queryKey: ['subordinates'],
    queryFn: userApi.subordinates,
  });

  const saveMutation = useMutation({
    mutationFn: async ({
      id,
      data,
      editableFields,
    }: {
      id?: string;
      data: TaskFormSchema;
      editableFields: EditableTaskFields | null;
    }) => {
      const payload = buildTaskPayload(data, editableFields, !id);
      if (id) {
        return taskApi.update(id, payload);
      }
      return taskApi.create(payload as TaskFormSchema);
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

  const deleteMutation = useMutation({
    mutationFn: (id: string) => taskApi.delete(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      setModalOpen(false);
      setSelectedTask(null);
      message.success('Задача удалена');
    },
    onError: (err: Error) => {
      message.error(err.message);
    },
  });

  const handleOpenCreate = () => {
    if (!assigneesQuery.isSuccess) {
      message.warning('Подождите, загружается список ответственных');
      return;
    }
    setSelectedTask(null);
    setEditable(null);
    setCanDelete(false);
    setModalOpen(true);
  };

  const handleOpenEdit = async (task: Task) => {
    setOpeningTaskId(task.id);
    try {
      const { task: detail } = await taskApi.get(task.id);
      setSelectedTask(detail);
      setEditable(detail.editable ?? null);
      setCanDelete(Boolean(detail.canDelete));
      setModalOpen(true);
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Не удалось загрузить задачу');
    } finally {
      setOpeningTaskId(null);
    }
  };

  const handleDelete = (): Promise<void> =>
    new Promise((resolve, reject) => {
      if (!selectedTask) {
        resolve();
        return;
      }
      Modal.confirm({
        title: 'Удалить задачу?',
        content: `«${selectedTask.title}» будет удалена без возможности восстановления.`,
        okText: 'Удалить',
        okType: 'danger',
        cancelText: 'Отмена',
        onOk: async () => {
          try {
            await deleteMutation.mutateAsync(selectedTask.id);
            resolve();
          } catch (err) {
            reject(err);
          }
        },
        onCancel: () => resolve(),
      });
    });

  const tasks = tasksQuery.data?.tasks ?? [];
  const groups = useMemo(() => groupTasks(tasks, groupMode), [tasks, groupMode]);

  if (!user) {
    return (
      <div className={styles.loading}>
        <Spin size="large" />
      </div>
    );
  }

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
            className={styles.groupSwitch}
          >
            <Radio.Button value="dueDate">По дате</Radio.Button>
            <Radio.Button value="assignee">По ответственным</Radio.Button>
            <Radio.Button value="none">Без группировки</Radio.Button>
          </Radio.Group>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={handleOpenCreate}
            disabled={assigneesQuery.isLoading}
          >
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
        ) : tasksQuery.isError ? null : (
          <TaskList
            groups={groups}
            onTaskClick={(t) => void handleOpenEdit(t)}
            isMobile={isMobile}
            openingTaskId={openingTaskId}
          />
        )}

        <TaskFormModal
          open={modalOpen}
          task={selectedTask}
          editable={editable}
          canDelete={canDelete}
          assigneeOptions={assigneesQuery.data?.users ?? []}
          assigneesLoading={assigneesQuery.isLoading}
          onClose={() => {
            setModalOpen(false);
            setSelectedTask(null);
          }}
          onSubmit={async (values) => {
            await saveMutation.mutateAsync({
              id: selectedTask?.id,
              data: values,
              editableFields: editable,
            });
          }}
          onDelete={selectedTask ? handleDelete : undefined}
          isSubmitting={saveMutation.isPending}
          isDeleting={deleteMutation.isPending}
        />
      </Content>
    </Layout>
  );
}
