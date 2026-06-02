import { Navigate } from 'react-router-dom';
import { Alert, Spin } from 'antd';
import { LoginForm } from '@/features/auth/ui/LoginForm/LoginForm';
import { useAuth } from '@/features/auth/model/useAuth';
import styles from './LoginPage.module.scss';

export function LoginPage() {
  const { isAuthenticated, isLoading, login, isLoggingIn, loginError, sessionError } = useAuth();

  if (isLoading) {
    return (
      <div className={styles.page}>
        <Spin size="large" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/tasks" replace />;
  }

  return (
    <div className={styles.page}>
      {sessionError && (
        <Alert type="error" message={sessionError} showIcon className={styles.alert} />
      )}
      <LoginForm
        onSubmit={async (values) => {
          await login(values);
        }}
        isLoading={isLoggingIn}
        error={loginError}
      />
    </div>
  );
}
