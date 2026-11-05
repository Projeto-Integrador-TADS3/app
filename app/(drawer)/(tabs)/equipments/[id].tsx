import { Alert, View, Text, Pressable, ActivityIndicator } from 'react-native'
import { useRouter, useLocalSearchParams, Stack } from 'expo-router'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import { useThemeColor } from 'heroui-native'

import { Container } from '@/components/container'
import { EquipmentPhotos } from '@/components/equipment/equipment-photos'
import { HtmlViewer } from '@/components/equipment/html-viewer'
import { ServiceCard } from '@/components/service/service-card'
import { VersionHistory } from '@/components/equipment/version-history'
import { useEquipment, useToggleEquipment } from '@/hooks/use-equipments'
import { useManufacturers } from '@/hooks/use-manufacturers'
import { useCriticalAnalyses } from '@/hooks/use-critical-analyses'
import { useServices } from '@/hooks/use-services'
import { useErrorToast } from '@/hooks/use-error-toast'
import { formatHours } from '@/lib/format-hours'

const StyledIonicons = withUniwind(Ionicons)

export default function EquipmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

  const { data: equipment, isLoading } = useEquipment(id)
  const { data: services } = useServices(id)
  const { data: manufacturers } = useManufacturers()
  const { data: criticalAnalyses } = useCriticalAnalyses()
  const showError = useErrorToast()
  const toggleMutation = useToggleEquipment({ onError: showError })

  const manufacturerName =
    equipment?.manufacturer?.name ??
    manufacturers?.find((m) => m.id === equipment?.manufacturerId)?.name

  const criticalAnalysis =
    equipment?.criticalAnalysis ??
    criticalAnalyses?.find((a) => a.id === equipment?.criticalAnalysisId)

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
      <View className="px-4 pt-4 gap-5">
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
          <View className="bg-card border border-border rounded-lg p-3">
            <Text className="text-xs text-muted-foreground mb-1">
              Requisito
            </Text>
            <Text className="text-sm text-foreground">
              {equipment.requirement}
            </Text>
          </View>
        ) : null}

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
                {tech.description && tech.description.replace(/<[^>]*>/g, '').trim() ? (
                  <HtmlViewer html={tech.description} />
                ) : (
                  <Text className="text-xs text-muted-foreground">Sem descrição</Text>
                )}
              </View>
            ))
          ) : (
            <Text className="text-sm text-muted-foreground">
              Nenhuma tecnologia cadastrada
            </Text>
          )}
        </View>

        {/* Critical analysis */}
        {criticalAnalysis ? (
          <View className="bg-card border border-border rounded-lg p-3 gap-1">
            <Text className="text-xs text-muted-foreground">
              Análise crítica — {criticalAnalysis.title}
            </Text>
            <Text className="text-xs text-muted-foreground">
              Engenheiro: {formatHours(criticalAnalysis.engineerHours)} · Técnico:{' '}
              {formatHours(criticalAnalysis.technicianHours)}
            </Text>
            <HtmlViewer html={criticalAnalysis.content} />
          </View>
        ) : null}

        {/* Scope */}
        {equipment.scope ? (
          <View className="bg-card border border-border rounded-lg p-3">
            <Text className="text-xs text-muted-foreground mb-1">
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
            <Text className="text-lg font-semibold text-foreground">
              Serviços ({services?.length ?? 0})
            </Text>
            <Pressable
              onPress={() =>
                router.push(`/equipments/${id}/services/new` as any)
              }
              className="bg-primary px-3 py-1.5 rounded-lg flex-row items-center gap-1"
            >
              <StyledIonicons
                name="add"
                size={16}
                className="text-primary-foreground"
              />
              <Text className="text-primary-foreground font-semibold text-xs">
                Serviço
              </Text>
            </Pressable>
          </View>

          {services && services.length > 0 ? (
            <View className="gap-2">
              {services.map((item) => (
                <ServiceCard
                  key={item.id}
                  service={item}
                  onPress={() =>
                    router.push(
                      `/equipments/${id}/services/${item.id}/edit` as any,
                    )
                  }
                />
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

        {/* Edit button */}
        <Pressable
          onPress={() => router.push(`/equipments/${id}/edit` as any)}
          className="bg-card border border-border rounded-xl py-3 items-center mb-8"
        >
          <View className="flex-row items-center gap-2">
            <StyledIonicons
              name="create-outline"
              size={18}
              className="text-primary"
            />
            <Text className="text-primary font-semibold">Editar Equipamento</Text>
          </View>
        </Pressable>
      </View>
    </Container>
  )
}
