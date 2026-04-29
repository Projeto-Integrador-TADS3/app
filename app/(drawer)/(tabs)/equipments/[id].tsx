import { Alert, View, Text, Pressable, FlatList, ActivityIndicator, useColorScheme } from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import { useThemeColor } from 'heroui-native'

import { Container } from '@/components/container'
import { EquipmentPhotos } from '@/components/equipment/equipment-photos'
import { HtmlViewer } from '@/components/equipment/html-viewer'
import { ServiceCard } from '@/components/service/service-card'
import { useEquipment, useToggleEquipment } from '@/hooks/use-equipments'
import { useServices } from '@/hooks/use-services'

const StyledIonicons = withUniwind(Ionicons)

export default function EquipmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

  const cardBg = isDark ? '#1C1C1E' : '#ffffff'
  const cardBorder = isDark ? '#374151' : '#e5e7eb'
  const fg = isDark ? '#e5e5e5' : '#1a1a1a'
  const muted = isDark ? '#9ca3af' : '#6b7280'

  const { data: equipment, isLoading } = useEquipment(id)
  const { data: services } = useServices(id)
  const toggleMutation = useToggleEquipment()

  const handleToggle = () => {
    if (!equipment) return
    Alert.alert(
      equipment.isActive ? 'Desativar equipamento?' : 'Ativar equipamento?',
      equipment.isActive
        ? 'Equipamentos inativos não aparecem no catálogo ativo.'
        : 'O equipamento voltará a aparecer no catálogo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: equipment.isActive ? 'Desativar' : 'Ativar',
          style: equipment.isActive ? 'destructive' : 'default',
          onPress: () => toggleMutation.mutate(id),
        },
      ],
    )
  }

  if (isLoading) {
    return (
      <Container>
        <Stack.Screen
          options={{
            title: 'Equipamento',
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
            title: 'Equipamento',
            headerShown: true,
            headerTintColor: themeColorForeground,
            headerStyle: { backgroundColor: themeColorBackground },
          }}
        />
        <View className="flex-1 items-center justify-center">
          <Text style={{ color: muted }}>
            Equipamento não encontrado
          </Text>
        </View>
      </Container>
    )
  }

  return (
    <Container>
      <Stack.Screen
        options={{
          title: equipment.name,
          headerShown: true,
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
        }}
      />
      <View className="px-4 pt-4 gap-5">
        {/* Header with status */}
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-2xl font-bold" style={{ color: fg }}>
              {equipment.name}
            </Text>
            <Text className="text-sm" style={{ color: muted }}>
              {equipment.manufacturer?.name} - {equipment.model}
            </Text>
          </View>
          <Pressable
            onPress={handleToggle}
            className={`px-3 py-1.5 rounded-full ${
              equipment.isActive ? 'bg-green-500/15' : 'bg-muted'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                equipment.isActive ? 'text-green-500' : 'text-muted-foreground'
              }`}
            >
              {equipment.isActive ? 'Ativo' : 'Inativo'}
            </Text>
          </Pressable>
        </View>

        {/* Requirement */}
        {equipment.requirement ? (
          <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor: cardBorder, borderRadius: 8, padding: 12 }}>
            <Text className="text-xs mb-1" style={{ color: muted }}>
              Requisito
            </Text>
            <Text className="text-sm" style={{ color: fg }}>
              {equipment.requirement}
            </Text>
          </View>
        ) : null}

        {/* Scope */}
        {equipment.scope ? (
          <View style={{ backgroundColor: cardBg, borderWidth: 1, borderColor: cardBorder, borderRadius: 8, padding: 12 }}>
            <Text className="text-xs mb-1" style={{ color: muted }}>
              Escopo técnico
            </Text>
            <HtmlViewer html={equipment.scope} />
          </View>
        ) : null}

        {/* Photos */}
        <EquipmentPhotos photos={equipment.photos} />

        {/* Services */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold" style={{ color: fg }}>
              Serviços ({services?.length ?? 0})
            </Text>
            <Pressable
              onPress={() =>
                router.push(`/equipments/${id}/services/new` as any)
              }
              className="bg-primary px-3 py-1.5 rounded-lg flex-row items-center gap-1"
            >
              <Ionicons
                name="add"
                size={16}
                color="#ffffff"
              />
              <Text className="font-semibold text-xs" style={{ color: '#ffffff' }}>
                Serviço
              </Text>
            </Pressable>
          </View>

          {services && services.length > 0 ? (
            <FlatList
              data={services}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ServiceCard
                  service={item}
                  onPress={() =>
                    router.push(
                      `/equipments/${id}/services/${item.id}/edit` as any,
                    )
                  }
                />
              )}
              scrollEnabled={false}
              contentContainerStyle={{ gap: 8 }}
            />
          ) : (
            <View className="items-center py-6 rounded-lg" style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }}>
              <StyledIonicons
                name="briefcase-outline"
                size={32}
                className="text-muted-foreground"
              />
              <Text className="text-sm mt-2" style={{ color: muted }}>
                Nenhum serviço cadastrado para este equipamento
              </Text>
            </View>
          )}
        </View>

        {/* Edit button */}
        <Pressable
          onPress={() => router.push(`/equipments/${id}/edit` as any)}
          style={{ backgroundColor: cardBg, borderWidth: 1, borderColor: cardBorder, borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginBottom: 32 }}
        >
          <View className="flex-row items-center gap-2">
            <StyledIonicons
              name="create-outline"
              size={18}
              className="text-primary"
            />
            <Text style={{ color: '#3b82f6' }} className="font-semibold">Editar Equipamento</Text>
          </View>
        </Pressable>
      </View>
    </Container>
  )
}
