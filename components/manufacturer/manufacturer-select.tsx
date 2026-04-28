import { useState } from 'react'
import { View, Text, TextInput, Pressable, FlatList, useColorScheme } from 'react-native'
import { cn } from 'heroui-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import type { Manufacturer } from '@/services/equipment'
import { useManufacturers } from '@/hooks/use-manufacturers'
import { useUIStore } from '@/stores/ui-store'

const StyledIonicons = withUniwind(Ionicons)

type Props = {
  value: string | null
  onChange: (id: string, name: string) => void
}

export function ManufacturerSelect({ value, onChange }: Props) {
  const colorScheme = useColorScheme()
  const placeholderColor = colorScheme === 'dark' ? '#888' : '#999'
  const [search, setSearch] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const { data: manufacturers } = useManufacturers()
  const { openCreateManufacturer } = useUIStore()

  const selected = manufacturers?.find((m: Manufacturer) => m.id === value)
  const filtered = manufacturers?.filter((m: Manufacturer) =>
    m.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <View className="gap-1.5">
      <Text className="text-sm font-medium text-foreground">Fabricante *</Text>

      {/* Selected value or trigger */}
      <Pressable
        onPress={() => setIsOpen(!isOpen)}
        className="flex-row items-center justify-between bg-card border border-border rounded-lg px-4 py-3"
      >
        <Text
          className={cn(
            'text-base',
            selected ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          {selected?.name ?? 'Selecionar fabricante...'}
        </Text>
        <StyledIonicons
          name={isOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          className="text-muted-foreground"
        />
      </Pressable>

      {/* Dropdown */}
      {isOpen && (
        <View className="bg-card border border-border rounded-lg mt-1 max-h-48 overflow-hidden">
          <View className="px-3 py-2 border-b border-border">
            <TextInput
              placeholder="Buscar fabricante..."
              placeholderTextColor={placeholderColor}
              value={search}
              onChangeText={setSearch}
              className="text-sm text-foreground py-1"
            />
          </View>
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onChange(item.id, item.name)
                  setIsOpen(false)
                  setSearch('')
                }}
                className={cn(
                  'px-4 py-2.5 border-b border-border/50',
                  value === item.id && 'bg-primary/10',
                )}
              >
                <Text
                  className={cn(
                    'text-sm',
                    value === item.id
                      ? 'text-primary font-medium'
                      : 'text-foreground',
                  )}
                >
                  {item.name}
                </Text>
              </Pressable>
            )}
            ListFooterComponent={
              <Pressable
                onPress={() => {
                  setIsOpen(false)
                  openCreateManufacturer()
                }}
                className="flex-row items-center gap-2 px-4 py-3"
              >
                <StyledIonicons
                  name="add-circle-outline"
                  size={18}
                  className="text-primary"
                />
                <Text className="text-sm text-primary font-medium">
                  Criar novo fabricante
                </Text>
              </Pressable>
            }
          />
        </View>
      )}
    </View>
  )
}
