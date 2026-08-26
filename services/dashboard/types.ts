export interface DashboardStatusItem {
  status: number
  label: string
  count: number
  revenue: number
}

export interface DashboardMonthItem {
  month: string
  count: number
  revenue: number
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
  totalPrice: number
  createdAt: string
  itemsCount: number
}

export interface DashboardSummary {
  totalProposals: number
  issuedProposals: number
  approvedProposals: number
  rejectedProposals: number
  totalRevenue: number
  approvedRevenue: number
  averageTicket: number
  totalClients: number
  totalEquipments: number
  activeEquipments: number
  totalServices: number
  internalServices: number
  externalServices: number
  statusBreakdown: DashboardStatusItem[]
  monthlyRevenue: DashboardMonthItem[]
  equipmentsByManufacturer: DashboardManufacturerItem[]
  recentProposals: DashboardRecentProposal[]
}
