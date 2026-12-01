import { Text, View } from 'react-native'
import { cn } from 'heroui-native'

import { ProposalStage, ProposalStatus } from '@/services/proposals'

export const PROPOSAL_STATUS_LABEL: Record<ProposalStatus, string> = {
  [ProposalStatus.Emitida]: 'Emitida',
  [ProposalStatus.Aprovada]: 'Aprovada',
  [ProposalStatus.Reprovada]: 'Reprovada',
}

export const PROPOSAL_STAGE_LABEL: Record<ProposalStage, string> = {
  [ProposalStage.EmAnalise]: 'Em análise',
  [ProposalStage.AguardandoCliente]: 'Aguardando cliente',
  [ProposalStage.EmExecucao]: 'Em execução',
  [ProposalStage.Concluida]: 'Concluída',
}

const STATUS_STYLE: Record<ProposalStatus, { bg: string; text: string }> = {
  [ProposalStatus.Emitida]: { bg: 'bg-blue-500/15', text: 'text-blue-500' },
  [ProposalStatus.Aprovada]: { bg: 'bg-green-500/15', text: 'text-green-500' },
  [ProposalStatus.Reprovada]: { bg: 'bg-red-500/15', text: 'text-red-500' },
}

type Props = {
  status: ProposalStatus
  size?: 'sm' | 'md'
}

export function ProposalStatusBadge({ status, size = 'sm' }: Props) {
  const style = STATUS_STYLE[status] ?? { bg: 'bg-muted', text: 'text-muted-foreground' }
  return (
    <View className={cn('rounded-full', style.bg, size === 'md' ? 'px-3 py-1.5' : 'px-2.5 py-0.5')}>
      <Text className={cn('font-semibold', style.text, size === 'md' ? 'text-sm' : 'text-xs')}>
        {PROPOSAL_STATUS_LABEL[status] ?? `Status ${status}`}
      </Text>
    </View>
  )
}
