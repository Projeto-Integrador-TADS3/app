import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseMutationOptions,
} from '@tanstack/react-query'
import { criticalAnalysisAdapter } from '@/services/critical-analysis'
import type { CriticalAnalysis, CreateCriticalAnalysisDTO } from '@/services/equipment/types'

export const criticalAnalysisKeys = {
  all: ['critical-analyses'] as const,
  lists: () => [...criticalAnalysisKeys.all, 'list'] as const,
}

export function useCriticalAnalyses() {
  return useQuery({
    queryKey: criticalAnalysisKeys.lists(),
    queryFn: () => criticalAnalysisAdapter.list(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateCriticalAnalysis(
  options?: UseMutationOptions<CriticalAnalysis, Error, CreateCriticalAnalysisDTO>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateCriticalAnalysisDTO) => criticalAnalysisAdapter.create(data),
    ...options,
    onSuccess: async (...args) => {
      await queryClient.invalidateQueries({ queryKey: criticalAnalysisKeys.lists() })
      options?.onSuccess?.(...args)
    },
  })
}
