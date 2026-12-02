import axios, {
  type AxiosInstance,
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import type { ApiRequestConfig, ApiErrorData, RequestOptions, HttpMethod } from './types';
import { ApiError } from './types';
import { tokenStorage } from './storage';
import { handleApiError } from './error-handler';

// ============================================================================
// Environment Configuration
// ============================================================================

const getBaseURL = (): string => {
  if (__DEV__) {
    // Use development API URL
    return process.env.EXPO_PUBLIC_API_BASE_URL || 'http://localhost:3000/api';
  }
  // Use production API URL
  return process.env.EXPO_PUBLIC_API_BASE_URL || 'http://54.83.131.77/api';
};

const API_BASE_URL = getBaseURL();
const API_TIMEOUT = 30000; // 30 seconds

// ============================================================================
// Token Refresh State Management
// ============================================================================

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: string) => void;
  reject: (error: ApiError) => void;
}> = [];

const processQueue = (error: ApiError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

// O contexto de autenticação registra aqui o que fazer quando o servidor recusa o
// token e ele não pode ser renovado (sessão vencida ou de outro servidor): apagar a
// sessão guardada e voltar ao login. Sem isso a tela ficava presa com erro de carga.
let authFailureHandler: (() => void) | null = null;

export const setAuthFailureHandler = (handler: (() => void) | null) => {
  authFailureHandler = handler;
};

const notifyAuthFailure = () => {
  try {
    authFailureHandler?.();
  } catch (error) {
    console.warn('Auth failure handler failed:', error);
  }
};

// ============================================================================
// Axios Instance Creation
// ============================================================================

const createApiClient = (): AxiosInstance => {
  const client = axios.create({
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  });

  // ============================================================================
  // Request Interceptor - Add Authorization Header
  // ============================================================================

  client.interceptors.request.use(
    async (
      config: InternalAxiosRequestConfig & { skipAuth?: boolean }
    ): Promise<InternalAxiosRequestConfig> => {
      // Skip auth for public endpoints
      if (config.skipAuth) {
        return config;
      }

      try {
        const token = await tokenStorage.getAccessToken();

        if (token) {
          // Check if token is about to expire (within 1 minute)
          const isExpired = await tokenStorage.isTokenExpired(60000);

          if (isExpired) {
            // Token will be refreshed by response interceptor
            // We still include it in case refresh fails
            config.headers.Authorization = `Bearer ${token}`;
          } else {
            config.headers.Authorization = `Bearer ${token}`;
          }
        }
      } catch (error) {
        console.warn('Failed to retrieve access token:', error);
      }

      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // ============================================================================
  // Response Interceptor - Handle Token Refresh
  // ============================================================================

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & {
        _retry?: boolean;
        skipAuth?: boolean;
        skipErrorHandler?: boolean;
      };

      // Skip error handling for auth-skipped requests or when explicitly requested
      if (originalRequest.skipAuth || originalRequest.skipErrorHandler) {
        return Promise.reject(error);
      }

      // Handle 401 Unauthorized errors
      if (error.response?.status === 401 && !originalRequest._retry) {
        // If we don't have a refresh token, just reject
        const refreshToken = await tokenStorage.getRefreshToken();
        if (!refreshToken) {
          // Clear tokens and send the user back to sign-in
          await tokenStorage.clearTokens();
          notifyAuthFailure();
          return Promise.reject(error);
        }

        // If already refreshing, queue the request
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({
              resolve: (token: string) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(client(originalRequest));
              },
              reject: (err: ApiError) => {
                reject(err);
              },
            });
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          // Attempt to refresh the token
          // skipAuth/skipErrorHandler: um 401 na própria renovação não pode cair de novo
          // neste tratamento (ficava na fila esperando a renovação que ele mesmo bloqueava).
          const response = await client.post(
            '/auth/refresh',
            { refreshToken },
            { skipAuth: true, skipErrorHandler: true } as AxiosRequestConfig
          );

          // Backend returns: { token, refreshToken, user, expiresIn }
          const accessToken = response.data.token;
          const newRefreshToken = response.data.refreshToken || refreshToken;
          const expiresAt = Date.now() + (response.data.expiresIn || 3600) * 1000;

          // Store the new tokens
          await tokenStorage.saveTokens({
            accessToken,
            refreshToken: newRefreshToken,
            expiresAt,
          });

          // Update the original request with the new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;

          // Process any queued requests
          processQueue(null, accessToken);

          // Retry the original request
          return client(originalRequest);
        } catch (refreshError) {
          // Refresh failed, clear tokens and reject all queued requests
          await tokenStorage.clearTokens();
          processQueue(refreshError, null);

          notifyAuthFailure();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      // For other errors, just reject
      return Promise.reject(error);
    }
  );

  return client;
};

// ============================================================================
// Exported API Client Instance
// ============================================================================

export const apiClient = createApiClient();

// ============================================================================
// Request Helper Functions
// ============================================================================

/**
 * Generic request function with type safety
 */
export async function request<T = unknown, TData = unknown, TParams = unknown>(
  config: ApiRequestConfig<TData, TParams>
): Promise<T> {
  const { url, method, data, options = {} } = config;

  const requestConfig: InternalAxiosRequestConfig & RequestOptions = {
    method,
    url,
    data,
    params: config.params,
    ...options,
  };

  try {
    const response = await apiClient.request(requestConfig);
    return response.data as T;
  } catch (error) {
    // Handle errors unless skipErrorHandler is set
    if (!options.skipErrorHandler) {
      // Only normalize when a response actually came back — network/timeout
      // failures (no response) must stay raw AxiosErrors so getErrorMessage's
      // isNetworkError/isTimeoutError checks (which key off AxiosError.code)
      // still recognize them.
      const normalized =
        axios.isAxiosError<ApiErrorData>(error) && error.response
          ? ApiError.fromAxiosError(error as AxiosError<ApiErrorData>)
          : error;
      throw new Error(handleApiError(normalized));
    }
    throw error;
  }
}

/**
 * Convenience method for GET requests
 */
export const get = <T = unknown, TParams = unknown>(
  url: string,
  params?: TParams,
  options?: RequestOptions
): Promise<T> => request<T, unknown, TParams>({ url, method: 'GET', params, options });

/**
 * Convenience method for POST requests
 */
export const post = <T = unknown, TData = unknown>(
  url: string,
  data?: TData,
  options?: RequestOptions
): Promise<T> => request<T, TData>({ url, method: 'POST', data, options });

/**
 * Convenience method for PUT requests
 */
export const put = <T = unknown, TData = unknown>(
  url: string,
  data?: TData,
  options?: RequestOptions
): Promise<T> => request<T, TData>({ url, method: 'PUT', data, options });

/**
 * Convenience method for PATCH requests
 */
export const patch = <T = unknown, TData = unknown>(
  url: string,
  data?: TData,
  options?: RequestOptions
): Promise<T> => request<T, TData>({ url, method: 'PATCH', data, options });

/**
 * Convenience method for DELETE requests
 */
export const del = <T = unknown, TParams = unknown>(
  url: string,
  params?: TParams,
  options?: RequestOptions
): Promise<T> => request<T, unknown, TParams>({ url, method: 'DELETE', params, options });

// ============================================================================
// Export client for advanced usage
// ============================================================================

export default apiClient;
