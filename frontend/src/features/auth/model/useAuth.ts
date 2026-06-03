import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api';
import { ApiClientError } from '@/shared/api/client';
import { tokenStorage } from '@/shared/api/token-storage';

export const AUTH_QUERY_KEY = ['auth', 'me'] as const;

export function useAuth() {
  const queryClient = useQueryClient();

  const meQuery = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      if (!tokenStorage.get()) {
        return null;
      }
      try {
        return await authApi.me();
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 401) {
          tokenStorage.clear();
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      tokenStorage.set(data.token);
      queryClient.setQueryData(AUTH_QUERY_KEY, { user: data.user });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      tokenStorage.clear();
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.clear();
    },
    onError: () => {
      tokenStorage.clear();
      queryClient.setQueryData(AUTH_QUERY_KEY, null);
      queryClient.clear();
    },
  });

  const loginError =
    loginMutation.error instanceof ApiClientError
      ? loginMutation.error.message
      : loginMutation.error
        ? 'Не удалось войти'
        : null;

  const sessionError =
    meQuery.error instanceof ApiClientError && meQuery.error.status !== 401
      ? meQuery.error.message
      : meQuery.error
        ? 'Не удалось проверить сессию'
        : null;

  return {
    user: meQuery.data?.user ?? null,
    isLoading: meQuery.isLoading,
    isAuthenticated: Boolean(meQuery.data?.user),
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
    isLoggingIn: loginMutation.isPending,
    loginError,
    sessionError,
    refetch: meQuery.refetch,
  };
}
