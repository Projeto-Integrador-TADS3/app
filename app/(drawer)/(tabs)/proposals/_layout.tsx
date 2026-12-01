import { Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'

// Garante a lista abaixo do detalhe quando ele é aberto a partir da Home.
export const unstable_settings = { initialRouteName: 'index' }

export default function ProposalsLayout() {
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerTintColor: themeColorForeground,
        headerStyle: { backgroundColor: themeColorBackground },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="[id]"
        options={{
          headerShown: true,
          headerTitle: 'Proposta',
          headerBackTitle: 'Voltar',
        }}
      />
    </Stack>
  )
}
