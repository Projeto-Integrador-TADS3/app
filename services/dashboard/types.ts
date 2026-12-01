export interface DashboardStatusItem {
  status: number
  label: string
  count: number
  /** Omitido para Engenheiro; o app não exibe. */
  revenue?: number
}

export interface DashboardMonthItem {
  month: string
  count: number
  /** Omitido para Engenheiro; o app não exibe. */
  revenue?: number
}

export interface DashboardManufacturerItem {
  manufacturerId: string
  manufacturerName: string
  totalEquipments: number
  activeEquipments: number
}

export interface DashboardRecentProposal {
  id: string
  clientId: string
  clientName: string
  userId: string
  userName: string
  status: number
  /** Omitido para Engenheiro; o app não exibe. */
  totalPrice?: number
  createdAt: string
  itemsCount: number
}

export interface DashboardSummary {
  totalProposals: number
  issuedProposals: number
  approvedProposals: number
  rejectedProposals: number
  /** Campos de valor: omitidos para Engenheiro; o app não exibe. */
  totalRevenue?: number
  approvedRevenue?: number
  averageTicket?: number
  totalClients: number
  /** Removidos do backend (#35); derivados de equipmentsByManufacturer em api.ts. */
  totalEquipments: number
  activeEquipments: number
  totalServices: number
  internalServices: number
  /** Removido do backend (#35); derivado de totalServices - internalServices. */
  externalServices: number
  statusBreakdown: DashboardStatusItem[]
  monthlyRevenue: DashboardMonthItem[]
  equipmentsByManufacturer: DashboardManufacturerItem[]
  recentProposals: DashboardRecentProposal[]
}
