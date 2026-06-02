import { Navigate } from 'react-router-dom';
import { LoginForm } from '@/features/auth/ui/LoginForm/LoginForm';
import { useAuth } from '@/features/auth/model/useAuth';
import styles from './LoginPage.module.scss';

export function LoginPage() {
  const { isAuthenticated, isLoading, login, isLoggingIn, loginError } = useAuth();

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/tasks" replace />;
  }

  return (
    <div className={styles.page}>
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
