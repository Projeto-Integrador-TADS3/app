import { Alert, ActivityIndicator, View } from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'

import { Container } from '@/components/container'
import { ServiceForm } from '@/components/service/service-form'
import { useServices, useUpdateService } from '@/hooks/use-services'

export default function EditServiceScreen() {
  const { id, serviceId } = useLocalSearchParams<{
    id: string
    serviceId: string
  }>()
  const router = useRouter()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

  const { data: services, isLoading } = useServices(id)
  const service = services?.find((s) => s.id === serviceId)

  const updateMutation = useUpdateService({
    onSuccess: () => {
      router.back()
    },
    onError: (error) => {
      Alert.alert('Erro', error.message)
    },
  })

  return (
    <Container>
      <Stack.Screen
        options={{
          title: 'Editar Serviço',
          headerShown: true,
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
        }}
      />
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
