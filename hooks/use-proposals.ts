import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { dashboardKeys } from '@/hooks/use-dashboard'
import {
  changeProposalStatus,
  getProposal,
  listProposals,
  type Proposal,
  type ProposalListFilters,
  type ProposalStatus,
} from '@/services/proposals'

export const proposalKeys = {
  all: ['proposals'] as const,
  lists: () => [...proposalKeys.all, 'list'] as const,
  list: (filters: ProposalListFilters) => [...proposalKeys.lists(), filters] as const,
  details: () => [...proposalKeys.all, 'detail'] as const,
  detail: (id: string) => [...proposalKeys.details(), id] as const,
}

export function useProposalList(filters: ProposalListFilters) {
  return useInfiniteQuery({
    queryKey: proposalKeys.list(filters),
    queryFn: ({ pageParam }) => listProposals(filters, pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    staleTime: 1000 * 30,
  })
}

export function useProposal(id: string) {
  return useQuery({
    queryKey: proposalKeys.detail(id),
    queryFn: () => getProposal(id),
    enabled: !!id,
  })
}

type ChangeStatusVars = {
  proposal: Pick<Proposal, 'id' | 'clientId'>
  status: ProposalStatus.Aprovada | ProposalStatus.Reprovada
}

export function useChangeProposalStatus(options?: {
  onSuccess?: (proposal: Proposal, vars: ChangeStatusVars) => void
  onError?: (error: unknown) => void
}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ proposal, status }: ChangeStatusVars) =>
      changeProposalStatus(proposal, status),
    onSuccess: async (updated, vars) => {
      queryClient.setQueryData(proposalKeys.detail(vars.proposal.id), (old: Proposal | undefined) =>
        old ? { ...old, status: updated.status, decidedAt: updated.decidedAt } : old,
      )
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: proposalKeys.all }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ])
      options?.onSuccess?.(updated, vars)
    },
    onError: (error) => options?.onError?.(error),
  })
}
