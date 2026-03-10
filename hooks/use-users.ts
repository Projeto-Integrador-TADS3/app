/**
 * Users Hooks
 * Demonstrates how to use TanStack Query with the unified API layer.
 */

import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query';

import { usersApi, type ListUsersParams, type UpdateUserRequest } from '@/services/users';
import { type User } from '@/services/users';

// ============================================================================
// Query Keys
// ============================================================================

export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params?: ListUsersParams) =>
    [...userKeys.lists(), params] as const,
  details: () => [...userKeys.all, 'detail'] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
  me: () => [...userKeys.all, 'me'] as const,
};

// ============================================================================
// Queries
// ============================================================================

/**
 * Fetch users list with optional pagination and search
 */
export function useUsers(
  params?: ListUsersParams,
  options?: Omit<UseQueryOptions<Awaited<ReturnType<typeof usersApi.list>>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => usersApi.list(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
    ...options,
  });
}

/**
 * Fetch a specific user by ID
 */
export function useUser(
  id: string,
  options?: Omit<UseQueryOptions<Awaited<ReturnType<typeof usersApi.get>>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn: () => usersApi.get(id),
    enabled: !!id,
    ...options,
  });
}

/**
 * Fetch the current user's profile
 */
export function useMe(
  options?: Omit<UseQueryOptions<Awaited<ReturnType<typeof usersApi.getMe>>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey: userKeys.me(),
    queryFn: () => usersApi.getMe(),
    staleTime: 1000 * 60 * 10, // 10 minutes
    ...options,
  });
}

// ============================================================================
// Mutations
// ============================================================================

/**
 * Create a new user
 */
export function useCreateUser(
  options?: UseMutationOptions<Awaited<ReturnType<typeof usersApi.create>>, Error, Parameters<typeof usersApi.create>[0]>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: usersApi.create,
    onSuccess: () => {
      // Invalidate users list queries
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    ...options,
  });
}

/**
 * Update a user
 */
export function useUpdateUser(
  options?: UseMutationOptions<
    Awaited<ReturnType<typeof usersApi.update>>,
    Error,
    { id: string; data: UpdateUserRequest }
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }) => usersApi.update(id, data),
    onSuccess: (_, { id }) => {
      // Invalidate specific user and lists
      queryClient.invalidateQueries({ queryKey: userKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: userKeys.me() });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    ...options,
  });
}

/**
 * Update current user's profile
 */
export function useUpdateMe(
  options?: UseMutationOptions<
    Awaited<ReturnType<typeof usersApi.updateMe>>,
    Error,
    UpdateUserRequest
  >
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: usersApi.updateMe,
    onSuccess: () => {
      // Invalidate me query
      queryClient.invalidateQueries({ queryKey: userKeys.me() });
    },
    ...options,
  });
}

/**
 * Delete a user
 */
export function useDeleteUser(
  options?: UseMutationOptions<Awaited<ReturnType<typeof usersApi.delete>>, Error, string>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: usersApi.delete,
    onSuccess: () => {
      // Invalidate users list
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
    ...options,
  });
}
