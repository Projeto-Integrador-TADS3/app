import { Alert } from 'react-native'
import { useRouter, Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'

import { Container } from '@/components/container'
import { EquipmentForm } from '@/components/equipment/equipment-form'
import { CreateManufacturerModal } from '@/components/manufacturer/create-manufacturer-modal'
import { useCreateEquipment } from '@/hooks/use-equipments'
import { useUIStore } from '@/stores/ui-store'

export default function NewEquipmentScreen() {
  const router = useRouter()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')
  const clearPhotos = useUIStore((s) => s.clearPhotos)

  const createMutation = useCreateEquipment({
    onSuccess: (equipment) => {
      clearPhotos()
      router.replace(`/(drawer)/(tabs)/equipments/${equipment.id}` as any)
    },
    onError: (error) => {
      Alert.alert('Erro', error.message)
    },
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
      <CreateManufacturerModal />
    </Container>
  )
}
