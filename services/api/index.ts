// Re-export types
export type {
  HttpMethod,
  ApiErrorData,
  ApiRequestConfig,
  RequestOptions,
  ApiResponse,
  PaginatedResponse,
  ApiPaginationMeta,
  TokenPair,
  RefreshTokenResponse,
  STORAGE_KEYS,
} from './types';

// Re-export ApiError class
export { ApiError } from './types';

// Re-export token storage
export { tokenStorage } from './storage';

// Re-export error handler
export { getErrorMessage, handleApiError, hasErrorMessage, type ErrorHandlerConfig } from './error-handler';

// Re-export API client and request helpers
export {
  apiClient,
  request,
  get,
  post,
  put,
  patch,
  del,
} from './client';

// Re-export auth API
export * from './auth';
