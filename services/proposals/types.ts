/** Espelha Models.Enums.ProposalStatus do backend. */
export enum ProposalStatus {
  Emitida = 1,
  Aprovada = 2,
  Reprovada = 3,
}

/** Espelha Models.Enums.ProposalStage do backend. */
export enum ProposalStage {
  EmAnalise = 1,
  AguardandoCliente = 2,
  EmExecucao = 3,
  Concluida = 4,
}

/** Espelha Models.Enums.ServiceType do backend. */
export enum ProposalServiceType {
  Interno = 1,
  Externo = 2,
}

/**
 * Campos de valor (`*Price`, `subtotal`, `lineTotal`...) chegam omitidos ou
 * nulos para o perfil Engenheiro; a UI só os exibe quando vierem preenchidos.
 */
export interface ProposalListItem {
  id: string
  code: string
  revision: number
  displayCode: string
  isCurrentRevision: boolean
  clientId: string
  clientName: string
  clientTradeName: string
  clientCity: string
  clientState: string
  contactName: string
  userId: string
  userName: string
  status: ProposalStatus
  stage: ProposalStage
  createdAt: string
  updatedAt?: string | null
  decidedAt?: string | null
  editingByUserName?: string | null
  itemsCount: number
  totalPrice?: number | null
  finalPrice?: number | null
}

export interface ProposalListTotals {
  count: number
  issued: number
  approved: number
  rejected: number
}

export interface ProposalListResponse {
  items: ProposalListItem[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  totals: ProposalListTotals
}

export interface ProposalListFilters {
  status?: ProposalStatus
  search?: string
}

export interface ProposalItemService {
  id: string
  serviceId: string
  description: string
  type: ProposalServiceType
  deadlineDays: number
  unitPrice?: number | null
  lineTotal?: number | null
}

export interface ProposalItem {
  id: string
  order: number
  equipmentId: string
  equipmentName: string
  equipmentModel: string
  manufacturerName: string
  equipmentQuantity: number
  sampleQuantity: number
  subtotal?: number | null
  services: ProposalItemService[]
}

export interface ProposalClientSnapshot {
  name: string
  tradeName: string
  cnpj: string
  city: string
  state: string
  contact?: { name: string; email: string; phone: string } | null
}

export interface ProposalEditLock {
  userName: string
}

export interface Proposal {
  id: string
  code: string
  revision: number
  displayCode: string
  isCurrentRevision: boolean
  clientId: string
  userName: string
  status: ProposalStatus
  stage: ProposalStage
  createdAt: string
  decidedAt?: string | null
  maxDeadlineDays: number
  notes: string
  client: ProposalClientSnapshot
  totalPrice?: number | null
  discountAmount?: number | null
  finalPrice?: number | null
  items: ProposalItem[]
  editLock?: ProposalEditLock | null
}
