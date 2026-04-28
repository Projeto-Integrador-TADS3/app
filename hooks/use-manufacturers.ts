import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { manufacturerAdapter } from '@/services/manufacturer'
import type { Manufacturer, CreateManufacturerDTO } from '@/services/equipment/types'

export const manufacturerKeys = {
  all: ['manufacturers'] as const,
  lists: () => [...manufacturerKeys.all, 'list'] as const,
}

export function useManufacturers() {
  return useQuery({
    queryKey: manufacturerKeys.lists(),
    queryFn: () => manufacturerAdapter.list(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateManufacturer(
  options?: UseMutationOptions<Manufacturer, Error, CreateManufacturerDTO>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateManufacturerDTO) =>
      manufacturerAdapter.create(data),
    ...options,
    onSuccess: async (...args) => {
      await queryClient.invalidateQueries({ queryKey: manufacturerKeys.lists() })
      options?.onSuccess?.(...args)
    },
  })
}
