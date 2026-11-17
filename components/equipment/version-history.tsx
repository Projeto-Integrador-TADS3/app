import { useState } from 'react'
import { ActivityIndicator, Pressable, Text, View } from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import { useEntityVersions } from '@/hooks/use-versions'
import type { VersionedEntityName } from '@/services/versions'

const StyledIonicons = withUniwind(Ionicons)

function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

type Props = {
  entityName: VersionedEntityName
  entityId: string
  currentVersion?: number
}

/** Seção recolhível "Histórico de versões" (carrega só quando aberta). */
export function VersionHistory({ entityName, entityId, currentVersion }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const { data: versions, isLoading, isError, refetch } = useEntityVersions(
    entityName,
    entityId,
    { enabled: isOpen },
  )

  return (
    <View className="bg-card border border-border rounded-lg">
      <Pressable
        onPress={() => setIsOpen((v) => !v)}
        className="flex-row items-center justify-between px-3 py-3"
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
      >
        <View className="flex-row items-center gap-2">
          <StyledIonicons name="time-outline" size={18} className="text-muted-foreground" />
          <Text className="text-sm font-semibold text-foreground">Histórico de versões</Text>
        </View>
        <StyledIonicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          className="text-muted-foreground"
        />
      </Pressable>

      {isOpen && (
        <View className="border-t border-border px-3 py-2">
          {isLoading ? (
            <View className="items-center py-4">
              <ActivityIndicator />
            </View>
          ) : isError ? (
            <Pressable onPress={() => refetch()} className="py-3">
              <Text className="text-sm text-muted-foreground">
                Não foi possível carregar o histórico. Toque para tentar novamente.
              </Text>
            </Pressable>
          ) : !versions || versions.length === 0 ? (
            <Text className="text-sm text-muted-foreground py-3">
              Nenhuma versão registrada.
            </Text>
          ) : (
            versions.map((v, index) => (
              <View
                key={v.id}
                className={`flex-row items-center gap-3 py-2.5 ${
                  index < versions.length - 1 ? 'border-b border-border/50' : ''
                }`}
              >
                <View className="px-2 py-0.5 rounded-full bg-primary/10 min-w-[40px] items-center">
                  <Text className="text-xs font-semibold text-primary">v{v.version}</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-sm text-foreground" numberOfLines={1}>
                    {v.changedByUserName || 'Usuário desconhecido'}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
                    {formatDateTime(v.changedAt)}
                  </Text>
                </View>
                {currentVersion === v.version && (
                  <Text className="text-xs font-medium text-green-500">Atual</Text>
                )}
              </View>
            ))
          )}
        </View>
      )}
    </View>
  )
}
