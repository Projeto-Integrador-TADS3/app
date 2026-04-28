import { cn } from 'heroui-native'
import { Text, TextInput, View, Pressable, useColorScheme } from 'react-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import { useUIStore } from '@/stores/ui-store'
import { useManufacturers } from '@/hooks/use-manufacturers'

const StyledIonicons = withUniwind(Ionicons)

export function EquipmentFilters() {
  const colorScheme = useColorScheme()
  const placeholderColor = colorScheme === 'dark' ? '#888' : '#999'
  const {
    equipmentSearch,
    equipmentManufacturerFilter,
    showInactiveEquipments,
    setSearch,
    setManufacturerFilter,
    toggleShowInactive,
    resetFilters,
  } = useUIStore()

  const { data: manufacturers } = useManufacturers()
  const hasFilters = equipmentSearch || equipmentManufacturerFilter || showInactiveEquipments

  return (
    <View className="gap-3">
      {/* Search */}
      <View className="relative">
        <StyledIonicons
          name="search"
          size={18}
          className="absolute left-3 top-1/2 -mt-2 text-muted-foreground"
          pointerEvents="none"
        />
        <TextInput
          placeholder="Buscar equipamento..."
          placeholderTextColor={placeholderColor}
          value={equipmentSearch}
          onChangeText={setSearch}
          className="bg-card border border-border rounded-lg pl-9 pr-4 py-2.5 text-foreground"
        />
      </View>

      {/* Filters row */}
      <View className="flex-row items-center gap-2 flex-wrap">
        {/* Manufacturer filter */}
        {manufacturers && manufacturers.length > 0 && (
          <View className="flex-row gap-1.5 flex-wrap flex-1">
            <Pressable
              onPress={() => setManufacturerFilter(null)}
              className={cn(
                'px-3 py-1.5 rounded-full border',
                !equipmentManufacturerFilter
                  ? 'bg-primary border-primary'
                  : 'bg-card border-border',
              )}
            >
              <Text
                className={cn(
                  'text-xs font-medium',
                  !equipmentManufacturerFilter
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground',
                )}
              >
                Todos
              </Text>
            </Pressable>
            {manufacturers.map((m) => (
              <Pressable
                key={m.id}
                onPress={() => setManufacturerFilter(m.id)}
                className={cn(
                  'px-3 py-1.5 rounded-full border',
                  equipmentManufacturerFilter === m.id
                    ? 'bg-primary border-primary'
                    : 'bg-card border-border',
                )}
              >
                <Text
                  className={cn(
                    'text-xs font-medium',
                    equipmentManufacturerFilter === m.id
                      ? 'text-primary-foreground'
                      : 'text-muted-foreground',
                  )}
                >
                  {m.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Show inactive toggle */}
        <Pressable
          onPress={toggleShowInactive}
          className={cn(
            'flex-row items-center gap-1.5 px-3 py-1.5 rounded-full border',
            showInactiveEquipments
              ? 'bg-warning/10 border-warning/30'
              : 'bg-card border-border',
          )}
        >
          <StyledIonicons
            name={showInactiveEquipments ? 'eye' : 'eye-off'}
            size={14}
            className={showInactiveEquipments ? 'text-warning' : 'text-muted-foreground'}
          />
          <Text
            className={cn(
              'text-xs font-medium',
              showInactiveEquipments ? 'text-warning' : 'text-muted-foreground',
            )}
          >
            Inativos
          </Text>
        </Pressable>

        {/* Reset */}
        {hasFilters && (
          <Pressable onPress={resetFilters}>
            <StyledIonicons
              name="close-circle"
              size={20}
              className="text-muted-foreground"
            />
          </Pressable>
        )}
      </View>
    </View>
  )
}
