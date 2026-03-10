/**
 * Users API Service
 * Demonstrates how to create a service for a specific resource using the unified API layer.
 */

import { get, post, patch, del } from '@/services/api';

// ============================================================================
// Types
// ============================================================================

export interface User {
  id: string;
  name: string;
  email: string;
  cpf: string;
  createdAt: string;
  updatedAt: string;
}

export interface ListUsersParams {
  page?: number;
  pageSize?: number;
  search?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
  cpf: string;
  password: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface PaginatedUsersResponse {
  data: User[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================================================
// Users API
// ============================================================================

export const usersApi = {
  /**
   * List users with pagination and search
   * Automatically includes JWT token
   */
  list: (params?: ListUsersParams) =>
    get<PaginatedUsersResponse>('/users', params),

  /**
   * Get a specific user by ID
   * Automatically includes JWT token
   */
  get: (id: string) =>
    get<User>(`/users/${id}`),

  /**
   * Get the current authenticated user's profile
   * Automatically includes JWT token
   */
  getMe: () =>
    get<User>('/users/me'),

  /**
   * Create a new user
   * Public endpoint - no token required
   */
  create: (data: CreateUserRequest) =>
    post<User, CreateUserRequest>('/users', data, { skipAuth: true }),

  /**
   * Update user information
   * Automatically includes JWT token
   */
  update: (id: string, data: UpdateUserRequest) =>
    patch<User, UpdateUserRequest>(`/users/${id}`, data),

  /**
   * Update the current user's profile
   * Automatically includes JWT token
   */
  updateMe: (data: UpdateUserRequest) =>
    patch<User, UpdateUserRequest>('/users/me', data),

  /**
   * Delete a user
   * Automatically includes JWT token
   */
  delete: (id: string) =>
    del<void>(`/users/${id}`),

  /**
   * Change the current user's password
   * Automatically includes JWT token
   */
  changePassword: (data: ChangePasswordRequest) =>
    post<void, ChangePasswordRequest>('/users/me/change-password', data),
};

export default usersApi;
