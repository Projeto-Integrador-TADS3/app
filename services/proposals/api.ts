import { get, post } from '@/services/api'
import {
  ProposalStatus,
  type Proposal,
  type ProposalListFilters,
  type ProposalListResponse,
} from './types'

type WithValues<T> = T | { $values?: T }

function unwrap<T>(value: WithValues<T[]> | undefined): T[] {
  if (Array.isArray(value)) return value
  return value?.$values ?? []
}

export const PROPOSALS_PAGE_SIZE = 20

export async function listProposals(
  filters: ProposalListFilters,
  page: number,
): Promise<ProposalListResponse> {
  const raw = await get<ProposalListResponse>('/proposals/list', {
    page,
    pageSize: PROPOSALS_PAGE_SIZE,
    status: filters.status,
    search: filters.search || undefined,
  })
  return { ...raw, items: unwrap(raw.items as WithValues<ProposalListResponse['items']>) }
}

export async function getProposal(id: string): Promise<Proposal> {
  const raw = await get<Proposal>(`/proposals/${id}`)
  return {
    ...raw,
    items: unwrap(raw.items as WithValues<Proposal['items']>).map((item) => ({
      ...item,
      services: unwrap(item.services as WithValues<typeof item.services>),
    })),
  }
}

/** Aprova ou reprova; o backend recusa (409) se outra pessoa estiver editando. */
export async function changeProposalStatus(
  proposal: Pick<Proposal, 'id' | 'clientId'>,
  status: ProposalStatus.Aprovada | ProposalStatus.Reprovada,
): Promise<Proposal> {
  const action = status === ProposalStatus.Aprovada ? 'approve' : 'reject'
  return post<Proposal>(`/proposals/${proposal.id}/${action}`, {
    clientId: proposal.clientId,
  })
}
