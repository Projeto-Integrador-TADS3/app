import { get } from '@/services/api'
import type { DashboardSummary } from './types'

type WithValues<T> = T | { $values?: T }

type RawDashboardSummary = Omit<
  DashboardSummary,
  'statusBreakdown' | 'monthlyRevenue' | 'equipmentsByManufacturer' | 'recentProposals'
> & {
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

  return {
    ...raw,
    statusBreakdown: unwrap(raw.statusBreakdown),
    monthlyRevenue: unwrap(raw.monthlyRevenue),
    equipmentsByManufacturer: unwrap(raw.equipmentsByManufacturer),
    recentProposals: unwrap(raw.recentProposals),
  }
}
