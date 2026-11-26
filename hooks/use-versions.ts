import { useQuery } from '@tanstack/react-query'
import { versionAdapter } from '@/services/versions'
import type { VersionedEntityName } from '@/services/versions'

export const versionKeys = {
  all: ['versions'] as const,
  entity: (entityName: VersionedEntityName, entityId: string) =>
    [...versionKeys.all, entityName, entityId] as const,
}

export function useEntityVersions(
  entityName: VersionedEntityName,
  entityId: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: versionKeys.entity(entityName, entityId),
    queryFn: () => versionAdapter.list({ entityName, entityId }),
    enabled: !!entityId && (options?.enabled ?? true),
    staleTime: 1000 * 30,
  })
}
