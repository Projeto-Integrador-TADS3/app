import { View, Alert } from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'
import { ActivityIndicator } from 'react-native'

import { Container } from '@/components/container'
import { EquipmentForm } from '@/components/equipment/equipment-form'
import { CreateManufacturerModal } from '@/components/manufacturer/create-manufacturer-modal'
import { useEquipment, useUpdateEquipment } from '@/hooks/use-equipments'
import { useUIStore } from '@/stores/ui-store'
import { useEffect } from 'react'

export default function EditEquipmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')
  const { clearPhotos, addPhoto } = useUIStore()

  const { data: equipment, isLoading } = useEquipment(id)

  // Load existing photos into UI store
  useEffect(() => {
    if (equipment?.photos?.length) {
      clearPhotos()
      equipment.photos.forEach((p) => {
        if (p.uri) addPhoto(p.uri)
      })
    }
  }, [equipment, clearPhotos, addPhoto])

  const updateMutation = useUpdateEquipment({
    onSuccess: () => {
      clearPhotos()
      router.back()
    },
    onError: (error) => {
      Alert.alert('Erro', error.message)
    },
  })

  if (isLoading) {
    return (
      <Container>
        <Stack.Screen
          options={{
            title: 'Editar Equipamento',
            headerShown: true,
            headerTintColor: themeColorForeground,
            headerStyle: { backgroundColor: themeColorBackground },
          }}
        />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      </Container>
    )
  }

  if (!equipment) {
    return (
      <Container>
        <Stack.Screen
          options={{
            title: 'Editar Equipamento',
            headerShown: true,
            headerTintColor: themeColorForeground,
            headerStyle: { backgroundColor: themeColorBackground },
          }}
        />
      </Container>
    )
  }

  return (
    <Container>
      <Stack.Screen
        options={{
          title: 'Editar Equipamento',
          headerShown: true,
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
        }}
      />
      <EquipmentForm
        initialData={equipment}
        onSubmit={(data) =>
          updateMutation.mutate({ id, data })
        }
        isSubmitting={updateMutation.isPending}
      />
      <CreateManufacturerModal />
    </Container>
  )
}
