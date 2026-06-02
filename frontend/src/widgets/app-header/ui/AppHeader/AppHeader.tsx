import { Button, Layout, Typography } from 'antd';
import { LogoutOutlined } from '@ant-design/icons';
import type { User } from '@/shared/types/api';
import { formatUserName } from '@/shared/lib/user';
import styles from './AppHeader.module.scss';

const { Header } = Layout;

type Props = {
  user: User;
  onLogout: () => void;
  isLoggingOut: boolean;
};

export function AppHeader({ user, onLogout, isLoggingOut }: Props) {
  return (
    <Header className={styles.header}>
      <Typography.Title level={4} className={styles.logo}>
        Корпоративные задачи
      </Typography.Title>
      <div className={styles.actions}>
        <span className={styles.userName}>{formatUserName(user)}</span>
        <Button
          icon={<LogoutOutlined />}
          onClick={onLogout}
          loading={isLoggingOut}
        >
          Выйти
        </Button>
      </div>
    </Header>
  );
}
