import { Alert, Pressable } from 'react-native'
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router'
import { useThemeColor } from 'heroui-native'
import { Ionicons } from '@expo/vector-icons'
import { useEffect } from 'react'

import { Container } from '@/components/container'
import { ServiceForm } from '@/components/service/service-form'
import { useCreateService } from '@/hooks/use-services'

export default function NewServiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const navigation = useNavigation()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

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
    onError: (error) => {
      Alert.alert('Erro', error.message)
    },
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
