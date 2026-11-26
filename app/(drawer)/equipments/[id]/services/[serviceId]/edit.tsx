import { ActivityIndicator, View, Pressable } from 'react-native'
import { useRouter, useLocalSearchParams, useNavigation } from 'expo-router'
import { useThemeColor } from 'heroui-native'
import { Ionicons } from '@expo/vector-icons'
import { useEffect } from 'react'

import { Container } from '@/components/container'
import { ServiceForm } from '@/components/service/service-form'
import { useServices, useUpdateService } from '@/hooks/use-services'
import { useErrorToast } from '@/hooks/use-error-toast'

export default function EditServiceScreen() {
  const { id, serviceId } = useLocalSearchParams<{
    id: string
    serviceId: string
  }>()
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
      headerTitle: 'Editar Serviço',
      headerTintColor: themeColorForeground,
      headerStyle: { backgroundColor: themeColorBackground },
      headerLeft: () => (
        <Pressable onPress={goBackToEquipment} style={{ marginLeft: 12 }}>
          <Ionicons name="arrow-back" size={24} color={themeColorForeground} />
        </Pressable>
      ),
    })
  }, [navigation, themeColorForeground, themeColorBackground, id])

  const { data: services, isLoading } = useServices(id)
  const service = services?.find((s) => s.id === serviceId)

  const updateMutation = useUpdateService({
    onSuccess: () => {
      goBackToEquipment()
    },
    onError: showError,
  })

  return (
    <Container>
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      ) : service ? (
        <ServiceForm
          initialData={service}
          onSubmit={(data) =>
            updateMutation.mutate({
              id: serviceId,
              equipmentId: id,
              data,
            })
          }
          isSubmitting={updateMutation.isPending}
        />
      ) : (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      )}
    </Container>
  )
}
