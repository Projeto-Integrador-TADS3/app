import { Alert, Pressable, Text, View, Image } from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'

import { useUIStore } from '@/stores/ui-store'
import { compressPhoto } from '@/lib/photo-utils'

const StyledIonicons = withUniwind(Ionicons)

export function PhotoPicker() {
  const { selectedPhotos, addPhoto, removePhoto } = useUIStore()
  const canAdd = selectedPhotos.length < 5

  const handlePickImage = async () => {
    Alert.alert('Adicionar foto', 'Escolha a origem', [
      {
        text: 'Camera',
        onPress: handleCamera,
      },
      {
        text: 'Galeria',
        onPress: handleGallery,
      },
      { text: 'Cancelar', style: 'cancel' },
    ])
  }

  const handleCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync()
    if (status !== 'granted') return

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
    })

    if (!result.canceled && result.assets[0]) {
      const compressed = await compressPhoto(result.assets[0].uri)
      addPhoto(compressed)
    }
  }

  const handleGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') return

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsMultipleSelection: true,
      selectionLimit: 5 - selectedPhotos.length,
    })

    if (!result.canceled) {
      for (const asset of result.assets) {
        const compressed = await compressPhoto(asset.uri)
        addPhoto(compressed)
      }
    }
  }

  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-foreground">
        Fotos (max. 5)
      </Text>
      <View className="flex-row gap-2 flex-wrap">
        {selectedPhotos.map((uri, index) => (
          <View key={uri} className="relative">
            <Image
              source={{ uri }}
              className="w-20 h-20 rounded-lg"
              resizeMode="cover"
            />
            {index === 0 && (
              <View className="absolute top-0.5 left-0.5 bg-primary px-1.5 py-0.5 rounded">
                <Text className="text-[10px] font-bold text-primary-foreground">
                  Principal
                </Text>
              </View>
            )}
            <Pressable
              onPress={() => removePhoto(index)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-destructive rounded-full items-center justify-center"
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <StyledIonicons name="close" size={12} className="text-white" />
            </Pressable>
          </View>
        ))}

        {canAdd && (
          <Pressable
            onPress={handlePickImage}
            className="w-20 h-20 rounded-lg border-2 border-dashed border-border items-center justify-center bg-muted/50"
          >
            <StyledIonicons
              name="add"
              size={24}
              className="text-muted-foreground"
            />
          </Pressable>
        )}
      </View>
    </View>
  )
}
