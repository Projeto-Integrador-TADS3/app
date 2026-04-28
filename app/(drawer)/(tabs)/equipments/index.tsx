import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native'
import { useRouter } from 'expo-router'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import { Container } from '@/components/container'
import { EquipmentCard } from '@/components/equipment/equipment-card'
import { EquipmentFilters } from '@/components/equipment/equipment-filters'
import { useEquipments } from '@/hooks/use-equipments'
import { useUIStore } from '@/stores/ui-store'

const StyledIonicons = withUniwind(Ionicons)

export default function EquipmentsScreen() {
  const router = useRouter()
  const {
    equipmentSearch,
    equipmentManufacturerFilter,
    showInactiveEquipments,
  } = useUIStore()

  const { data, isLoading, refetch, isRefetching } = useEquipments({
    search: equipmentSearch || undefined,
    manufacturerId: equipmentManufacturerFilter ?? undefined,
    includeInactive: showInactiveEquipments,
  })

  const equipments = data?.data ?? []

  return (
    <Container className="px-4 pt-4">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-2xl font-bold text-foreground">
          Equipamentos
        </Text>
        <Pressable
          onPress={() => router.push('/equipments/new' as any)}
          className="bg-primary px-4 py-2 rounded-lg flex-row items-center gap-1.5"
        >
          <StyledIonicons name="add" size={18} className="text-primary-foreground" />
          <Text className="text-primary-foreground font-semibold text-sm">
            Novo
          </Text>
        </Pressable>
      </View>

      <EquipmentFilters />

      {isLoading ? (
        <View className="flex-1 items-center justify-center mt-8">
          <ActivityIndicator size="large" />
          <Text className="text-muted-foreground mt-2">
            Carregando equipamentos...
          </Text>
        </View>
      ) : (
        <FlatList
          data={equipments}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <EquipmentCard
              equipment={item}
              onPress={() =>
                router.push(`/(drawer)/(tabs)/equipments/${item.id}`)
              }
            />
          )}
          contentContainerStyle={{ gap: 10, paddingBottom: 20, paddingTop: 12 }}
          ListEmptyComponent={
            <View className="items-center justify-center py-12">
              <StyledIonicons
                name="construct-outline"
                size={48}
                className="text-muted-foreground"
              />
              <Text className="text-muted-foreground mt-3 text-center">
                Nenhum equipamento encontrado
              </Text>
            </View>
          }
          refreshing={isRefetching}
          onRefresh={refetch}
        />
      )}
    </Container>
  )
}
