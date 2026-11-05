export type VersionedEntityName =
  | 'Equipment'
  | 'Service'
  | 'CriticalAnalysis'
  | 'Client'
  | 'Manufacturer'

export interface EntityVersion {
  id: string
  entityName: VersionedEntityName | string
  entityId: string
  version: number
  changedByUserName: string
  changedAt: string
  /** Foto completa da entidade. Chaves de valor são removidas para Engenheiro. */
  snapshot: Record<string, unknown>
}

export interface EntityVersionFilters {
  entityName: VersionedEntityName
  entityId: string
}
