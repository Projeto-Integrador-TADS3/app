import type { EntityVersion, EntityVersionFilters } from './types'

export interface VersionAdapter {
  /** Mais recente primeiro. */
  list(filters: EntityVersionFilters): Promise<EntityVersion[]>
}
