import type { EntityVersion, EntityVersionFilters } from './types'
import type { VersionAdapter } from './adapter'

export const mockVersionAdapter: VersionAdapter = {
  async list({ entityName, entityId }: EntityVersionFilters): Promise<EntityVersion[]> {
    const versions: EntityVersion[] = [
      {
        id: `${entityId}-v2`,
        entityName,
        entityId,
        version: 2,
        changedByUserName: 'Engenheiro Demo',
        changedAt: '2026-03-10T14:30:00Z',
        snapshot: {},
      },
      {
        id: `${entityId}-v1`,
        entityName,
        entityId,
        version: 1,
        changedByUserName: 'Admin',
        changedAt: '2026-01-15T10:00:00Z',
        snapshot: {},
      },
    ]
    return versions
  },
}
