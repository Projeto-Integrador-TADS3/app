import { Alert } from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'

import { Container } from '@/components/container'
import { ServiceForm } from '@/components/service/service-form'
import { useCreateService } from '@/hooks/use-services'

export default function NewServiceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

  const createMutation = useCreateService({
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
          title: 'Novo Serviço',
          headerShown: true,
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
        }}
      />
      <ServiceForm
        onSubmit={(data) =>
          createMutation.mutate({ equipmentId: id, data })
        }
        isSubmitting={createMutation.isPending}
      />
    </Container>
  )
}
