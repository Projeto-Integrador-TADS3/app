import { cn } from 'heroui-native'
import { Image, Pressable, Text, View } from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import type { Equipment } from '@/services/equipment'

const StyledIonicons = withUniwind(Ionicons)

type Props = {
  equipment: Equipment
  onPress: () => void
  manufacturerName?: string
}

export function EquipmentCard({ equipment, onPress, manufacturerName }: Props) {
  const photos = equipment.photos ?? []
  const coverPhoto = photos.find((p) => p.isPrimary) ?? photos[0]

  return (
    <Pressable
      onPress={onPress}
      className={cn(
        'flex-row items-center bg-card border border-border rounded-xl p-3 gap-3',
        !equipment.isActive && 'opacity-60',
      )}
    >
      {/* Photo or placeholder */}
      <View className="w-[70px] h-[70px] rounded-lg bg-muted items-center justify-center overflow-hidden">
        {coverPhoto ? (
          <Image
            source={{ uri: coverPhoto.uri }}
            className="w-full h-full"
            resizeMode="cover"
          />
        ) : (
          <StyledIonicons
            name="image-outline"
            size={28}
            className="text-muted-foreground"
          />
        )}
      </View>

      {/* Info */}
      <View className="flex-1 gap-1">
        <Text
          className="text-base font-semibold text-foreground"
          numberOfLines={1}
        >
          {equipment.name}
        </Text>
        <Text className="text-sm text-muted-foreground" numberOfLines={1}>
          {equipment.manufacturer?.name ?? manufacturerName ?? 'Sem fabricante'}
        </Text>
        <Text className="text-xs text-muted-foreground" numberOfLines={1}>
          Modelo: {equipment.model}
        </Text>
        {equipment.technologies.length > 0 && (
          <Text className="text-xs text-muted-foreground" numberOfLines={1}>
            {equipment.technologies.length === 1 ? 'Tecnologia' : 'Tecnologias'}:{' '}
            {equipment.technologies.map((t) => t.name).join(', ')}
          </Text>
        )}
        <View className="flex-row items-center gap-2 mt-0.5">
          <View
            className={cn(
              'px-2 py-0.5 rounded-full',
              equipment.isActive ? 'bg-green-500/15' : 'bg-muted',
            )}
          >
            <Text
              className={cn(
                'text-xs font-medium',
                equipment.isActive
                  ? 'text-green-500'
                  : 'text-muted-foreground',
              )}
            >
              {equipment.isActive ? 'Ativo' : 'Inativo'}
            </Text>
          </View>
        </View>
      </View>

      {/* Chevron */}
      <StyledIonicons
        name="chevron-forward"
        size={20}
        className="text-muted-foreground"
      />
    </Pressable>
  )
}
