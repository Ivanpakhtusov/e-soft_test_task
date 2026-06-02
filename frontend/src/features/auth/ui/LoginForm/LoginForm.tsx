import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Button, Form, Input } from 'antd';
import styles from './LoginForm.module.scss';

const loginSchema = z.object({
  login: z.string().min(1, 'Введите логин'),
  password: z.string().min(1, 'Введите пароль'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

type Props = {
  onSubmit: (values: LoginFormValues) => Promise<void>;
  isLoading: boolean;
  error: string | null;
};

export function LoginForm({ onSubmit, isLoading, error }: Props) {
  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { login: '', password: '' },
  });

  return (
    <div className={styles.card}>
      <h1 className={styles.title}>Корпоративные задачи</h1>
      <p className={styles.subtitle}>Войдите в систему управления задачами</p>

      {error && <Alert type="error" message={error} showIcon className={styles.alert} />}

      <Form layout="vertical" onFinish={handleSubmit(onSubmit)} className={styles.form}>
        <Controller
          name="login"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Логин"
              validateStatus={fieldState.error ? 'error' : ''}
              help={fieldState.error?.message}
            >
              <Input {...field} size="large" placeholder="ivan" autoComplete="username" />
            </Form.Item>
          )}
        />

        <Controller
          name="password"
          control={control}
          render={({ field, fieldState }) => (
            <Form.Item
              label="Пароль"
              validateStatus={fieldState.error ? 'error' : ''}
              help={fieldState.error?.message}
            >
              <Input.Password
                {...field}
                size="large"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </Form.Item>
          )}
        />

        <Button type="primary" htmlType="submit" size="large" block loading={isLoading}>
          Войти
        </Button>
      </Form>
    </div>
  );
}
