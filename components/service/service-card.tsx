import { Pressable, Text, View, useColorScheme } from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import type { Service } from '@/services/equipment'
import { formatCurrency } from '@/lib/format-currency'

const StyledIonicons = withUniwind(Ionicons)

type Props = {
  service: Service
  onPress?: () => void
}

export function ServiceCard({ service, onPress }: Props) {
  const isInterno = service.type === 'Interno'
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'

  const cardBg = isDark ? '#1C1C1E' : '#ffffff'
  const cardBorder = isDark ? '#374151' : '#e5e7eb'
  const fg = isDark ? '#e5e5e5' : '#1a1a1a'
  const muted = isDark ? '#9ca3af' : '#6b7280'

  return (
    <Pressable
      onPress={onPress}
      style={{ backgroundColor: cardBg, borderWidth: 1, borderColor: cardBorder, borderRadius: 12, padding: 16, gap: 8 }}
    >
      <Text className="text-sm font-medium" style={{ color: fg }} numberOfLines={2}>
        {service.description}
      </Text>
      <View className="flex-row items-center gap-3">
        {/* Type badge */}
        <View
          style={{
            paddingHorizontal: 10,
            paddingVertical: 2,
            borderRadius: 999,
            backgroundColor: isInterno
              ? (isDark ? 'rgba(59,130,246,0.15)' : 'rgba(59,130,246,0.1)')
              : (isDark ? 'rgba(234,179,8,0.15)' : 'rgba(234,179,8,0.1)'),
          }}
        >
          <Text
            className="text-xs font-semibold"
            style={{ color: isInterno ? '#3b82f6' : '#eab308' }}
          >
            {service.type}
          </Text>
        </View>

        {/* Price */}
        <Text className="text-sm font-bold" style={{ color: fg }}>
          {formatCurrency(service.price)}
        </Text>

        {/* Deadline */}
        <View className="flex-row items-center gap-1">
          <StyledIonicons
            name="time-outline"
            size={14}
            className="text-muted-foreground"
          />
          <Text className="text-xs" style={{ color: muted }}>
            {service.deadlineDays} dia{service.deadlineDays !== 1 ? 's' : ''}
          </Text>
        </View>
      </View>
    </Pressable>
  )
}
