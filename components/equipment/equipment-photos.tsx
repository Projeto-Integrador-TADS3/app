import { useState } from 'react'
import {
  View,
  Text,
  Pressable,
  Modal,
  Image,
  FlatList,
} from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import type { EquipmentPhoto } from '@/services/equipment'

const StyledIonicons = withUniwind(Ionicons)

type Props = {
  photos: EquipmentPhoto[]
  editable?: boolean
  onRemove?: (index: number) => void
}

export function EquipmentPhotos({ photos, editable, onRemove }: Props) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null)

  if (photos.length === 0) {
    return (
      <View className="items-center justify-center py-6 bg-muted/30 rounded-lg">
        <StyledIonicons
          name="images-outline"
          size={36}
          className="text-muted-foreground"
        />
        <Text className="text-sm text-muted-foreground mt-2">
          Nenhuma foto cadastrada
        </Text>
      </View>
    )
  }

  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-foreground">
        Fotos ({photos.length})
      </Text>
      <FlatList
        data={photos}
        horizontal
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <Pressable
            onPress={() => setViewerIndex(index)}
            className="relative mr-2"
          >
            <Image
              source={{ uri: item.uri }}
              className="w-24 h-24 rounded-lg"
              resizeMode="cover"
            />
            {index === 0 && (
              <View className="absolute top-0.5 left-0.5 bg-primary px-1.5 py-0.5 rounded">
                <Text className="text-[10px] font-bold text-primary-foreground">
                  Principal
                </Text>
              </View>
            )}
            {editable && onRemove && (
              <Pressable
                onPress={() => onRemove(index)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-destructive rounded-full items-center justify-center"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <StyledIonicons
                  name="close"
                  size={12}
                  className="text-white"
                />
              </Pressable>
            )}
          </Pressable>
        )}
        showsHorizontalScrollIndicator={false}
      />

      {/* Fullscreen viewer */}
      <Modal
        visible={viewerIndex !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerIndex(null)}
      >
        <View className="flex-1 bg-black/90 items-center justify-center">
          <Pressable
            className="absolute top-12 right-4 z-10"
            onPress={() => setViewerIndex(null)}
          >
            <StyledIonicons name="close" size={28} className="text-white" />
          </Pressable>
          {viewerIndex !== null && photos[viewerIndex] && (
            <Image
              source={{ uri: photos[viewerIndex].uri }}
              className="w-full h-[80%]"
              resizeMode="contain"
            />
          )}
          <View className="flex-row gap-4 mt-4">
            <Pressable
              onPress={() =>
                setViewerIndex((prev) =>
                  prev !== null && prev > 0 ? prev - 1 : prev,
                )
              }
              className="p-3"
            >
              <StyledIonicons
                name="chevron-back"
                size={28}
                className="text-white"
              />
            </Pressable>
            <Pressable
              onPress={() =>
                setViewerIndex((prev) =>
                  prev !== null && prev < photos.length - 1 ? prev + 1 : prev,
                )
              }
              className="p-3"
            >
              <StyledIonicons
                name="chevron-forward"
                size={28}
                className="text-white"
              />
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  )
}
