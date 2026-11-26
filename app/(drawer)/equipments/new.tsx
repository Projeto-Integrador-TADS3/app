import { useEffect } from 'react'
import { useRouter, Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'

import { Container } from '@/components/container'
import { EquipmentForm } from '@/components/equipment/equipment-form'
import { CreateCriticalAnalysisModal } from '@/components/critical-analysis/create-critical-analysis-modal'
import { useCreateEquipment } from '@/hooks/use-equipments'
import { useErrorToast } from '@/hooks/use-error-toast'
import { useUIStore } from '@/stores/ui-store'

export default function NewEquipmentScreen() {
  const router = useRouter()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')
  const clearPhotos = useUIStore((s) => s.clearPhotos)
  const showError = useErrorToast()

  useEffect(() => {
    clearPhotos()
    return clearPhotos
  }, [clearPhotos])

  const createMutation = useCreateEquipment({
    onSuccess: (equipment) => {
      clearPhotos()
      router.replace(`/(drawer)/(tabs)/equipments/${equipment.id}` as any)
    },
    onError: showError,
  })

  return (
    <Container>
      <Stack.Screen
        options={{
          title: 'Novo Equipamento',
          headerShown: true,
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
        }}
      />
      <EquipmentForm
        onSubmit={(data) => createMutation.mutate(data)}
        isSubmitting={createMutation.isPending}
      />
      <CreateCriticalAnalysisModal />
    </Container>
  )
}
