import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { serviceAdapter } from '@/services/service'
import { equipmentKeys } from '@/hooks/use-equipments'
import type { Service, CreateServiceDTO, UpdateServiceDTO } from '@/services/equipment/types'

export const serviceKeys = {
  all: ['services'] as const,
  byEquipment: (equipmentId: string) =>
    [...serviceKeys.all, 'equipment', equipmentId] as const,
  detail: (id: string) => [...serviceKeys.all, 'detail', id] as const,
}

export function useServices(
  equipmentId: string,
  options?: Omit<
    UseQueryOptions<Awaited<ReturnType<typeof serviceAdapter.list>>>,
    'queryKey' | 'queryFn'
  >,
) {
  return useQuery({
    queryKey: serviceKeys.byEquipment(equipmentId),
    queryFn: () => serviceAdapter.list(equipmentId),
    enabled: !!equipmentId,
    staleTime: 1000 * 60 * 5,
    ...options,
  })
}

export function useCreateService(
  options?: UseMutationOptions<
    Service,
    Error,
    { equipmentId: string; data: CreateServiceDTO }
  >,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ equipmentId, data }) =>
      serviceAdapter.create(equipmentId, data),
    ...options,
    onSuccess: async (...args) => {
      const [, { equipmentId }] = args
      await queryClient.invalidateQueries({ queryKey: serviceKeys.byEquipment(equipmentId) })
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(equipmentId) })
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.lists() })
      options?.onSuccess?.(...args)
    },
  })
}

export function useUpdateService(
  options?: UseMutationOptions<
    Service,
    Error,
    { id: string; equipmentId: string; data: UpdateServiceDTO }
  >,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }) => serviceAdapter.update(id, data),
    ...options,
    onSuccess: async (...args) => {
      const [, { equipmentId }] = args
      await queryClient.invalidateQueries({ queryKey: serviceKeys.byEquipment(equipmentId) })
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(equipmentId) })
      await queryClient.invalidateQueries({ queryKey: equipmentKeys.lists() })
      options?.onSuccess?.(...args)
    },
  })
}
