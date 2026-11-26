import { get } from '@/services/api'
import type { EntityVersion, EntityVersionFilters } from './types'
import type { VersionAdapter } from './adapter'

export const apiVersionAdapter: VersionAdapter = {
  async list({ entityName, entityId }: EntityVersionFilters): Promise<EntityVersion[]> {
    const data = await get<EntityVersion[]>('/versions', { entityName, entityId })
    return [...(data ?? [])].sort((a, b) => b.version - a.version)
  },
}
