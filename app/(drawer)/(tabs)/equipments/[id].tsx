import { View, Text, ActivityIndicator } from 'react-native'
import { useLocalSearchParams, Stack } from 'expo-router'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import { useThemeColor } from 'heroui-native'

import { Container } from '@/components/container'
import { EquipmentPhotos } from '@/components/equipment/equipment-photos'
import { HtmlViewer } from '@/components/equipment/html-viewer'
import { ServiceCard } from '@/components/service/service-card'
import { VersionHistory } from '@/components/equipment/version-history'
import { useEquipment } from '@/hooks/use-equipments'
import { useManufacturers } from '@/hooks/use-manufacturers'
import { useServices } from '@/hooks/use-services'

const StyledIonicons = withUniwind(Ionicons)

export default function EquipmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

  const { data: equipment, isLoading } = useEquipment(id)
  const { data: services } = useServices(id)
  const { data: manufacturers } = useManufacturers()

  const manufacturerName =
    equipment?.manufacturer?.name ??
    manufacturers?.find((m) => m.id === equipment?.manufacturerId)?.name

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
          <Text className="text-muted-foreground">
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
      <View className="px-4 pt-4 pb-8 gap-5">
        {/* Header with status */}
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-2xl font-bold text-foreground">
              {equipment.name}
            </Text>
            <Text className="text-sm text-muted-foreground">
              {[manufacturerName, equipment.model].filter(Boolean).join(' - ')}
            </Text>
          </View>
          {equipment.version ? (
            <View className="px-2.5 py-1.5 rounded-full bg-primary/10 mr-2">
              <Text className="text-xs font-semibold text-primary">
                v{equipment.version}
              </Text>
            </View>
          ) : null}
          <View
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
          </View>
        </View>

        {/* Type and accreditation */}
        <View className="flex-row flex-wrap gap-2">
          <View className="px-3 py-1.5 rounded-full bg-primary/10">
            <Text className="text-xs font-semibold text-primary">
              {equipment.type === 'Calibracao' ? 'Calibração' : 'Ensaio'}
            </Text>
          </View>
          {equipment.isAccredited ? (
            <View className="px-3 py-1.5 rounded-full bg-green-500/15">
              <Text className="text-xs font-semibold text-green-600">
                Acreditado · selo Anatel
              </Text>
            </View>
          ) : null}
        </View>

        {/* Technologies */}
        <View className="gap-2">
          <Text className="text-lg font-semibold text-foreground">
            Tecnologias ({equipment.technologies.length})
          </Text>
          {equipment.technologies.length > 0 ? (
            equipment.technologies.map((tech, index) => (
              <View
                key={tech.id ?? `${tech.name}-${index}`}
                className="bg-card border border-border rounded-lg p-3 gap-1"
              >
                <Text className="text-sm font-semibold text-foreground">
                  {tech.name}
                </Text>
                {tech.scope && tech.scope.replace(/<[^>]*>/g, '').trim() ? (
                  <HtmlViewer html={tech.scope} />
                ) : (
                  <Text className="text-xs text-muted-foreground">Sem escopo descrito</Text>
                )}
              </View>
            ))
          ) : (
            <Text className="text-sm text-muted-foreground">
              Nenhuma tecnologia cadastrada
            </Text>
          )}
        </View>

        {/* Photos */}
        <EquipmentPhotos photos={equipment.photos} />

        {/* Services */}
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-foreground">
              Serviços ({services?.length ?? 0})
            </Text>
          </View>

          {services && services.length > 0 ? (
            <View className="gap-2">
              {services.map((item) => (
                <ServiceCard key={item.id} service={item} />
              ))}
            </View>
          ) : (
            <View className="items-center py-6 bg-muted/30 rounded-lg">
              <StyledIonicons
                name="briefcase-outline"
                size={32}
                className="text-muted-foreground"
              />
              <Text className="text-sm text-muted-foreground mt-2">
                Nenhum serviço cadastrado para este equipamento
              </Text>
            </View>
          )}
        </View>

        {/* Version history */}
        <VersionHistory
          entityName="Equipment"
          entityId={id}
          currentVersion={equipment.version}
        />

      </View>
    </Container>
  )
}
