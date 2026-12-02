import { QueryClient, focusManager } from '@tanstack/react-query';
import { AppState, Platform, type AppStateStatus } from 'react-native';

/**
 * No React Native não existe evento de foco da janela: liga o focusManager ao
 * AppState para que `refetchOnWindowFocus` dispare quando o app volta ao
 * primeiro plano.
 */
if (Platform.OS !== 'web') {
  focusManager.setEventListener((handleFocus) => {
    const subscription = AppState.addEventListener('change', (status: AppStateStatus) => {
      handleFocus(status === 'active');
    });
    return () => subscription.remove();
  });
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  const status = (error as { statusCode?: number } | null)?.statusCode;

  if (typeof status === 'number' && status >= 400 && status < 500) {
    return false;
  }

  return failureCount < 2;
}

/**
 * Cliente do TanStack Query configurado com opções padrão
 *
 * - staleTime: 5 minutos - dados considerados "fresh" por 5 minutos
 * - gcTime: 30 minutos - tempo antes de remover dados do cache (garbage collection)
 * - retry: até 2 tentativas, exceto em erros 4xx
 * - refetchOnReconnect: revalida quando a conexão volta
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos
      gcTime: 1000 * 60 * 30, // 30 minutos (anteriormente conhecido como cacheTime)
      retry: shouldRetry,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      refetchOnMount: false,
    },
    mutations: {
      retry: 0,
    },
  },
});
