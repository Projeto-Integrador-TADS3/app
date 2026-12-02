import { get } from '@/services/api'
import type { DashboardSummary } from './types'

type WithValues<T> = T | { $values?: T }

type RawDashboardSummary = Omit<
  DashboardSummary,
  | 'statusBreakdown'
  | 'monthlyRevenue'
  | 'equipmentsByManufacturer'
  | 'recentProposals'
  | 'totalEquipments'
  | 'activeEquipments'
  | 'externalServices'
> & {
  totalEquipments?: number
  activeEquipments?: number
  externalServices?: number
  statusBreakdown?: WithValues<DashboardSummary['statusBreakdown']>
  monthlyRevenue?: WithValues<DashboardSummary['monthlyRevenue']>
  equipmentsByManufacturer?: WithValues<DashboardSummary['equipmentsByManufacturer']>
  recentProposals?: WithValues<DashboardSummary['recentProposals']>
}

function unwrap<T>(value: WithValues<T[]> | undefined): T[] {
  if (Array.isArray(value)) return value
  return value?.$values ?? []
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const raw = await get<RawDashboardSummary>('/dashboard/summary')

  const equipmentsByManufacturer = unwrap(raw.equipmentsByManufacturer)
  const sum = (pick: (m: (typeof equipmentsByManufacturer)[number]) => number) =>
    equipmentsByManufacturer.reduce((acc, m) => acc + (pick(m) ?? 0), 0)

  return {
    ...raw,
    // O backend deixou de enviar estes três campos; mantém compatibilidade com as duas versões.
    totalEquipments: raw.totalEquipments ?? sum((m) => m.totalEquipments),
    activeEquipments: raw.activeEquipments ?? sum((m) => m.activeEquipments),
    externalServices:
      raw.externalServices ?? Math.max(0, (raw.totalServices ?? 0) - (raw.internalServices ?? 0)),
    statusBreakdown: unwrap(raw.statusBreakdown),
    monthlyRevenue: unwrap(raw.monthlyRevenue),
    equipmentsByManufacturer,
    recentProposals: unwrap(raw.recentProposals),
  }
}
