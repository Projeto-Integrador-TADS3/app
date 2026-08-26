import { useQuery } from '@tanstack/react-query'
import { manufacturerAdapter } from '@/services/manufacturer'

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
