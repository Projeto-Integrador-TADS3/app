import { useState } from 'react'
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native'
import { useRouter } from 'expo-router'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import { cn } from 'heroui-native'

import { Container } from '@/components/container'
import { ProposalCard } from '@/components/proposal/proposal-card'
import { PROPOSAL_STATUS_LABEL } from '@/components/proposal/proposal-status-badge'
import { useDebouncedValue } from '@/hooks/use-debounced-value'
import { useProposalList } from '@/hooks/use-proposals'
import { ProposalStatus } from '@/services/proposals'

const StyledIonicons = withUniwind(Ionicons)

const STATUS_TABS: { label: string; value?: ProposalStatus }[] = [
  { label: 'Todas' },
  { label: PROPOSAL_STATUS_LABEL[ProposalStatus.Emitida], value: ProposalStatus.Emitida },
  { label: PROPOSAL_STATUS_LABEL[ProposalStatus.Aprovada], value: ProposalStatus.Aprovada },
  { label: PROPOSAL_STATUS_LABEL[ProposalStatus.Reprovada], value: ProposalStatus.Reprovada },
]

export default function ProposalsScreen() {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<ProposalStatus | undefined>()
  const debouncedSearch = useDebouncedValue(search.trim(), 400)

  const {
    data,
    isLoading,
    isError,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useProposalList({ status, search: debouncedSearch || undefined })

  const proposals = data?.pages.flatMap((p) => p.items) ?? []
  const totalCount = data?.pages[0]?.totalCount

  return (
    <Container className="px-4 pt-4" isScrollable={false}>
      <View className="flex-row items-end justify-between mb-4">
        <Text className="text-2xl font-bold text-foreground">Propostas</Text>
        {totalCount != null && (
          <Text className="text-xs text-muted-foreground">
            {totalCount} {totalCount === 1 ? 'proposta' : 'propostas'}
          </Text>
        )}
      </View>

      <View className="gap-3">
        <View className="relative">
          <StyledIonicons
            name="search"
            size={18}
            className="absolute left-3 top-1/2 -mt-2 text-muted-foreground"
            pointerEvents="none"
          />
          <TextInput
            placeholder="Buscar por cliente ou código..."
            placeholderTextColor="#999"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            returnKeyType="search"
            className="bg-card border border-border rounded-lg pl-9 pr-4 py-2.5 text-foreground"
          />
        </View>

        <View className="flex-row gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = tab.value === status
            return (
              <Pressable
                key={tab.label}
                onPress={() => setStatus(tab.value)}
                className={cn(
                  'flex-1 items-center py-2 rounded-full border',
                  active ? 'bg-primary border-primary' : 'bg-card border-border',
                )}
              >
                <Text
                  className={cn(
                    'text-xs font-medium',
                    active ? 'text-primary-foreground' : 'text-foreground',
                  )}
                >
                  {tab.label}
                </Text>
              </Pressable>
            )
          })}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center mt-8">
          <ActivityIndicator size="large" />
          <Text className="text-muted-foreground mt-2">Carregando propostas...</Text>
        </View>
      ) : (
        <FlatList
          data={proposals}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ProposalCard
              proposal={item}
              onPress={() => router.push(`/(drawer)/(tabs)/proposals/${item.id}`)}
            />
          )}
          contentContainerStyle={{ gap: 10, paddingBottom: 20, paddingTop: 12 }}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) fetchNextPage()
          }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={
            isFetchingNextPage ? <ActivityIndicator className="py-4" /> : null
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-12">
              <StyledIonicons
                name={isError ? 'cloud-offline-outline' : 'document-text-outline'}
                size={48}
                className="text-muted-foreground"
              />
              <Text className="text-muted-foreground mt-3 text-center">
                {isError
                  ? 'Não foi possível carregar as propostas. Puxe para tentar de novo.'
                  : 'Nenhuma proposta encontrada'}
              </Text>
            </View>
          }
          refreshing={isRefetching && !isFetchingNextPage}
          onRefresh={refetch}
        />
      )}
    </Container>
  )
}
