import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native'
import { Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import { Container } from '@/components/container'
import { CreateManufacturerModal } from '@/components/manufacturer/create-manufacturer-modal'
import { useManufacturers } from '@/hooks/use-manufacturers'
import { useUIStore } from '@/stores/ui-store'

const StyledIonicons = withUniwind(Ionicons)

export default function ManufacturersScreen() {
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')
  const { openCreateManufacturer } = useUIStore()

  const { data: manufacturers, isLoading, refetch } = useManufacturers()

  return (
    <Container>
      <Stack.Screen
        options={{
          title: 'Fabricantes',
          headerShown: true,
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
        }}
      />
      <View className="px-4 pt-4 gap-4">
        <Pressable
          onPress={openCreateManufacturer}
          className="bg-primary px-4 py-2.5 rounded-lg flex-row items-center justify-center gap-2"
        >
          <StyledIonicons
            name="add"
            size={18}
            className="text-primary-foreground"
          />
          <Text className="text-primary-foreground font-semibold text-sm">
            Novo Fabricante
          </Text>
        </Pressable>

        {isLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="large" />
          </View>
        ) : (
          <FlatList
            data={manufacturers}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View className="bg-card border border-border rounded-lg px-4 py-3 flex-row items-center gap-3">
                <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center">
                  <Text className="text-primary font-bold text-sm">
                    {item.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text className="text-foreground text-base">{item.name}</Text>
              </View>
            )}
            contentContainerStyle={{ gap: 8 }}
            ListEmptyComponent={
              <View className="items-center py-12">
                <StyledIonicons
                  name="business-outline"
                  size={40}
                  className="text-muted-foreground"
                />
                <Text className="text-muted-foreground mt-2">
                  Nenhum fabricante cadastrado
                </Text>
              </View>
            }
            refreshing={false}
            onRefresh={refetch}
          />
        )}
      </View>
      <CreateManufacturerModal />
    </Container>
  )
}
