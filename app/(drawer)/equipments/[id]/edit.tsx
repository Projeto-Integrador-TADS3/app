import { View } from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'
import { ActivityIndicator } from 'react-native'

import { Container } from '@/components/container'
import { EquipmentForm } from '@/components/equipment/equipment-form'
import { CreateCriticalAnalysisModal } from '@/components/critical-analysis/create-critical-analysis-modal'
import { useEquipment, useUpdateEquipment } from '@/hooks/use-equipments'
import { useErrorToast } from '@/hooks/use-error-toast'
import { useUIStore } from '@/stores/ui-store'
import { useEffect } from 'react'

export default function EditEquipmentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')
  const clearPhotos = useUIStore((s) => s.clearPhotos)
  const addPhoto = useUIStore((s) => s.addPhoto)
  const showError = useErrorToast()

  const { data: equipment, isLoading } = useEquipment(id)
  const photoUris = equipment?.photos?.map((p) => p.uri).join('|') ?? ''

  useEffect(() => {
    clearPhotos()
    photoUris
      .split('|')
      .filter(Boolean)
      .forEach((uri) => addPhoto(uri))

    return clearPhotos
  }, [photoUris, clearPhotos, addPhoto])

  const updateMutation = useUpdateEquipment({
    onSuccess: () => {
      clearPhotos()
      router.back()
    },
    onError: showError,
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
      <CreateCriticalAnalysisModal />
    </Container>
  )
}
