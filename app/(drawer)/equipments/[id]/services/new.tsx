import { Pressable } from 'react-native'
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router'
import { useThemeColor } from 'heroui-native'
import { Ionicons } from '@expo/vector-icons'
import { useEffect } from 'react'

import { Container } from '@/components/container'
import { ServiceForm } from '@/components/service/service-form'
import { useCreateService } from '@/hooks/use-services'
import { useErrorToast } from '@/hooks/use-error-toast'

export default function NewServiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const navigation = useNavigation()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')
  const showError = useErrorToast()

  const goBackToEquipment = () => {
    router.replace(`/(drawer)/(tabs)/equipments/${id}` as any)
  }

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerTitle: 'Novo Serviço',
      headerTintColor: themeColorForeground,
      headerStyle: { backgroundColor: themeColorBackground },
      headerLeft: () => (
        <Pressable onPress={goBackToEquipment} style={{ marginLeft: 12 }}>
          <Ionicons name="arrow-back" size={24} color={themeColorForeground} />
        </Pressable>
      ),
    })
  }, [navigation, themeColorForeground, themeColorBackground, id])

  const createMutation = useCreateService({
    onSuccess: () => {
      goBackToEquipment()
    },
    onError: showError,
  })

  return (
    <Container>
      <ServiceForm
        onSubmit={(data) =>
          createMutation.mutate({ equipmentId: id, data })
        }
        isSubmitting={createMutation.isPending}
      />
    </Container>
  )
}
