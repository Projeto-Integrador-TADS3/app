import type { AxiosError } from 'axios';
import { ApiError, type ApiErrorData } from './types';

function isAxiosError(error: unknown): error is AxiosError<ApiErrorData> {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    (error as { isAxiosError?: boolean }).isAxiosError === true
  );
}

/**
 * Error handler configuration
 */
export interface ErrorHandlerConfig {
  /**
   * Custom error messages for specific status codes
   */
  messages?: Partial<Record<number, string>>;

  /**
   * Whether to throw a simplified error with only message
   * Default: false (throws full ApiError)
   */
  throwSimplified?: boolean;
}

/**
 * Get a user-friendly error message from an ApiError
 */
export function getErrorMessage(error: unknown): string {
  if (ApiError.isNetworkError(error)) {
    return 'Erro de conexão. Verifique sua internet.';
  }

  if (ApiError.isTimeoutError(error)) {
    return 'Tempo esgotado. Tente novamente.';
  }

  const apiError =
    error instanceof ApiError
      ? error
      : isAxiosError(error)
        ? ApiError.fromAxiosError(error)
        : null;

  if (apiError) {
    // Status code based messages
    const statusMessages: Record<number, string> = {
      400: 'Dados inválidos. Verifique as informações.',
      401: 'Não autorizado. Faça login novamente.',
      403: 'Você não tem permissão para realizar esta ação.',
      404: 'Recurso não encontrado.',
      409: 'Conflito de dados. Tente novamente.',
      422: 'Erro de validação. Verifique os dados.',
      429: 'Muitas tentativas. Aguarde um momento.',
      500: 'Erro interno do servidor. Tente novamente.',
      502: 'Servidor indisponível. Tente novamente.',
      503: 'Serviço em manutenção. Tente novamente mais tarde.',
      504: 'Tempo limite excedido. Tente novamente.',
    };

    const backendMessage = isAxiosError(error)
      ? error.response?.data?.message
      : apiError.message;

    return (
      backendMessage ||
      statusMessages[apiError.statusCode] ||
      'Erro inesperado. Tente novamente.'
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Erro inesperado. Tente novamente.';
}

/**
 * Handle an API error and return a user-friendly message
 * Can optionally throw a simplified error or return the message
 */
export function handleApiError(
  error: unknown,
  config: ErrorHandlerConfig = {}
): string {
  const message = getErrorMessage(error);

  if (config.throwSimplified) {
    throw new Error(message);
  }

  return message;
}

/**
 * Type guard to check if an error has a message property
 */
export function hasErrorMessage(error: unknown): error is { message: string } {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof (error as { message: string }).message === 'string'
  );
}
