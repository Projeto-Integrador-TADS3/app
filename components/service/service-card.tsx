import { Pressable, Text, View } from 'react-native'
import { cn } from 'heroui-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import type { Service } from '@/services/equipment'
import { formatHours } from '@/lib/format-hours'

const StyledIonicons = withUniwind(Ionicons)

type Props = {
  service: Service
  onPress?: () => void
}

export function ServiceCard({ service, onPress }: Props) {
  const isInterno = service.type === 'Interno'

  return (
    <Pressable
      onPress={onPress}
      className="bg-card border border-border rounded-xl p-4 gap-2"
    >
      <Text className="text-sm font-medium text-foreground" numberOfLines={2}>
        {service.label || service.technologyName}
      </Text>
      <View className="flex-row flex-wrap items-center gap-3">
        {/* Type badge */}
        <View
          className={cn(
            'px-2.5 py-0.5 rounded-full',
            isInterno ? 'bg-primary/10' : 'bg-warning/10',
          )}
        >
          <Text
            className={cn(
              'text-xs font-semibold',
              isInterno ? 'text-primary' : 'text-warning',
            )}
          >
            {service.type}
          </Text>
        </View>

        {/* Deadline */}
        <View className="flex-row items-center gap-1">
          <StyledIonicons
            name="time-outline"
            size={14}
            className="text-muted-foreground"
          />
          <Text className="text-xs text-muted-foreground">
            {service.deadlineDays} dia{service.deadlineDays !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Hours */}
        <View className="flex-row items-center gap-1">
          <StyledIonicons name="construct-outline" size={14} className="text-muted-foreground" />
          <Text className="text-xs text-muted-foreground">
            Eng. {formatHours(service.engineerHours)} · Téc. {formatHours(service.technicianHours)}
          </Text>
        </View>

        {service.isAccredited ? (
          <View className="px-2.5 py-0.5 rounded-full bg-green-500/15">
            <Text className="text-xs font-semibold text-green-600">Anatel</Text>
          </View>
        ) : null}
      </View>
    </Pressable>
  )
}
