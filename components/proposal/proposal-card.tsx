import { Pressable, Text, View } from 'react-native'

import { ProposalStatusBadge } from '@/components/proposal/proposal-status-badge'
import { formatCurrency } from '@/lib/format-currency'
import type { ProposalListItem } from '@/services/proposals'

type Props = {
  proposal: ProposalListItem
  onPress?: () => void
}

export function ProposalCard({ proposal, onPress }: Props) {
  const total = proposal.finalPrice ?? proposal.totalPrice
  const clientName = proposal.clientTradeName || proposal.clientName

  return (
    <Pressable
      onPress={onPress}
      className="bg-card border border-border rounded-xl p-4 gap-2 active:opacity-70"
    >
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground" numberOfLines={1}>
            {clientName}
          </Text>
          <Text className="text-xs text-muted-foreground">
            {proposal.displayCode} · {proposal.itemsCount} {proposal.itemsCount === 1 ? 'item' : 'itens'}
          </Text>
        </View>
        <ProposalStatusBadge status={proposal.status} />
      </View>
      <View className="flex-row items-center justify-between">
        <Text className="text-xs text-muted-foreground">
          {new Date(proposal.createdAt).toLocaleDateString('pt-BR')} · {proposal.userName}
        </Text>
        {total != null && (
          <Text className="text-sm font-bold text-foreground">{formatCurrency(total)}</Text>
        )}
      </View>
    </Pressable>
  )
}
