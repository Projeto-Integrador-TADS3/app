import type { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';

// ============================================================================
// HTTP Method Types
// ============================================================================

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

// ============================================================================
// API Error Types
// ============================================================================

export interface ApiErrorData {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
  statusCode?: number;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static fromAxiosError(error: AxiosError<ApiErrorData>): ApiError {
    const statusCode = error.response?.status || 0;
    const data = error.response?.data;

    // Only trust a message the backend actually sent — the raw axios
    // message (e.g. "Request failed with status code 500") is English
    // and not something we want shown to the user. Leaving this empty
    // lets getErrorMessage() fall back to its translated status map.
    return new ApiError(data?.message ?? '', statusCode, data?.code, data?.details);
  }

  static isNetworkError(error: unknown): error is AxiosError {
    return (
      error instanceof Error &&
      'isAxiosError' in error &&
      (error as AxiosError).code === 'ERR_NETWORK'
    );
  }

  static isTimeoutError(error: unknown): error is AxiosError {
    return (
      error instanceof Error &&
      'isAxiosError' in error &&
      (error as AxiosError).code === 'ECONNABORTED'
    );
  }

  isUnauthorized(): boolean {
    return this.statusCode === 401;
  }

  isForbidden(): boolean {
    return this.statusCode === 403;
  }

  isNotFound(): boolean {
    return this.statusCode === 404;
  }

  isConflict(): boolean {
    return this.statusCode === 409;
  }

  isValidationError(): boolean {
    return this.statusCode === 422;
  }

  isServerError(): boolean {
    return this.statusCode >= 500 && this.statusCode < 600;
  }
}

// ============================================================================
// Request Configuration Types
// ============================================================================

export interface RequestOptions extends Omit<AxiosRequestConfig, 'method' | 'url' | 'data' | 'params'> {
  skipAuth?: boolean;
  skipErrorHandler?: boolean;
  signal?: AbortSignal;
}

export interface ApiRequestConfig<TData = unknown, TParams = unknown> {
  url: string;
  method: HttpMethod;
  data?: TData;
  params?: TParams;
  options?: RequestOptions;
}

// ============================================================================
// Response Types
// ============================================================================

export interface ApiPaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: ApiPaginationMeta;
}

export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
}

// ============================================================================
// Token Types
// ============================================================================

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
}

export interface RefreshTokenResponse extends TokenPair {}

// ============================================================================
// Storage Keys
// ============================================================================

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  TOKEN_EXPIRES_AT: 'token_expires_at',
} as const;
