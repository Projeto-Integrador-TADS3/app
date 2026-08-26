import { View, Text, FlatList, Pressable, ActivityIndicator } from 'react-native'
import { Stack } from 'expo-router'
import { useThemeColor } from 'heroui-native'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'

import { Container } from '@/components/container'
import { HtmlViewer } from '@/components/equipment/html-viewer'
import { CreateCriticalAnalysisModal } from '@/components/critical-analysis/create-critical-analysis-modal'
import { useCriticalAnalyses } from '@/hooks/use-critical-analyses'
import { useUIStore } from '@/stores/ui-store'

const StyledIonicons = withUniwind(Ionicons)

export default function CriticalAnalysesScreen() {
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')
  const { openCreateCriticalAnalysis } = useUIStore()

  const { data: criticalAnalyses, isLoading, refetch } = useCriticalAnalyses()

  return (
    <Container>
      <Stack.Screen
        options={{
          title: 'Análises Críticas',
          headerShown: true,
          headerTintColor: themeColorForeground,
          headerStyle: { backgroundColor: themeColorBackground },
        }}
      />
      <View className="px-4 pt-4 gap-4 flex-1">
        <Pressable
          onPress={openCreateCriticalAnalysis}
          className="bg-primary px-4 py-2.5 rounded-lg flex-row items-center justify-center gap-2"
        >
          <StyledIonicons
            name="add"
            size={18}
            className="text-primary-foreground"
          />
          <Text className="text-primary-foreground font-semibold text-sm">
            Nova Análise Crítica
          </Text>
        </Pressable>

        {isLoading ? (
          <View className="items-center py-8">
            <ActivityIndicator size="large" />
          </View>
        ) : (
          <FlatList
            data={criticalAnalyses}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View className="bg-card border border-border rounded-lg px-4 py-3 gap-1.5">
                <Text className="text-foreground text-base font-semibold">
                  {item.title}
                </Text>
                <HtmlViewer html={item.content} />
              </View>
            )}
            contentContainerStyle={{ gap: 8 }}
            ListEmptyComponent={
              <View className="items-center py-12">
                <StyledIonicons
                  name="shield-checkmark-outline"
                  size={40}
                  className="text-muted-foreground"
                />
                <Text className="text-muted-foreground mt-2">
                  Nenhuma análise crítica cadastrada
                </Text>
              </View>
            }
            refreshing={false}
            onRefresh={refetch}
          />
        )}
      </View>
      <CreateCriticalAnalysisModal />
    </Container>
  )
}
