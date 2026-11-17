import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { equipmentAdapter } from '@/services/equipment'
import { versionKeys } from '@/hooks/use-versions'
import type {
  Equipment,
  EquipmentFilters,
  CreateEquipmentDTO,
  UpdateEquipmentDTO,
} from '@/services/equipment'

export const equipmentKeys = {
  all: ['equipments'] as const,
  lists: () => [...equipmentKeys.all, 'list'] as const,
  list: (filters: EquipmentFilters) =>
    [...equipmentKeys.lists(), filters] as const,
  details: () => [...equipmentKeys.all, 'detail'] as const,
  detail: (id: string) => [...equipmentKeys.details(), id] as const,
}

export function useEquipments(
  filters: EquipmentFilters = {},
  options?: Omit<
    UseQueryOptions<Awaited<ReturnType<typeof equipmentAdapter.list>>>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: equipmentKeys.list(filters),
    queryFn: () => equipmentAdapter.list(filters),
    staleTime: 1000 * 60 * 5,
    ...options,
  })
}

export function useEquipment(
  id: string,
  options?: Omit<
    UseQueryOptions<Awaited<ReturnType<typeof equipmentAdapter.get>>>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: equipmentKeys.detail(id),
    queryFn: () => equipmentAdapter.get(id),
    enabled: !!id,
    ...options,
  })
}

export function useCreateEquipment(
  options?: UseMutationOptions<Equipment, Error, CreateEquipmentDTO>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateEquipmentDTO) => equipmentAdapter.create(data),
    ...options,
    onSuccess: async (...args) => {
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.lists() })
      options?.onSuccess?.(...args)
    },
  })
}

export function useUpdateEquipment(
  options?: UseMutationOptions<
    Equipment,
    Error,
    { id: string; data: UpdateEquipmentDTO }
  >,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateEquipmentDTO }) =>
      equipmentAdapter.update(id, data),
    ...options,
    onSuccess: async (...args) => {
      const [, { id }] = args
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(id) })
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.lists() })
      await queryClient.invalidateQueries({ queryKey: versionKeys.entity('Equipment', id) })
      options?.onSuccess?.(...args)
    },
  })
}

export function useToggleEquipment(
  options?: UseMutationOptions<Equipment, Error, string>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => equipmentAdapter.toggle(id),
    ...options,
    onSuccess: async (...args) => {
      const [, id] = args
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(id) })
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.lists() })
      await queryClient.invalidateQueries({ queryKey: versionKeys.entity('Equipment', id) })
      options?.onSuccess?.(...args)
    },
  })
}
