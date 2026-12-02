import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { withUniwind } from 'uniwind'
import { Ionicons } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'
import { cn, useThemeColor, useToast } from 'heroui-native'

import { Container } from '@/components/container'
import {
  PROPOSAL_STAGE_LABEL,
  ProposalStatusBadge,
} from '@/components/proposal/proposal-status-badge'
import { useSession } from '@/contexts/auth-context'
import { useErrorToast } from '@/hooks/use-error-toast'
import { useChangeProposalStatus, useProposal } from '@/hooks/use-proposals'
import { formatCurrency } from '@/lib/format-currency'
import { ProposalServiceType, ProposalStatus } from '@/services/proposals'

const StyledIonicons = withUniwind(Ionicons)

/** Mesmos perfis autorizados pelo backend em POST /proposals/{id}/approve|reject. */
const DECISION_ROLES = ['Comercial', 'Admin']

export default function ProposalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { session } = useSession()
  const { toast } = useToast()
  const showError = useErrorToast()
  const themeColorForeground = useThemeColor('foreground')
  const themeColorBackground = useThemeColor('background')

  const { data: proposal, isLoading, isError, refetch } = useProposal(id)
  const changeStatus = useChangeProposalStatus({
    onSuccess: (_, { status }) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
      toast.show({
        variant: 'success',
        label: status === ProposalStatus.Aprovada ? 'Proposta aprovada' : 'Proposta reprovada',
      })
    },
    onError: (error) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {})
      showError(error)
    },
  })

  const headerOptions = {
    title: proposal?.displayCode ?? 'Proposta',
    headerShown: true,
    headerTintColor: themeColorForeground,
    headerStyle: { backgroundColor: themeColorBackground },
  }

  if (isLoading) {
    return (
      <Container>
        <Stack.Screen options={headerOptions} />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" />
        </View>
      </Container>
    )
  }

  if (!proposal) {
    return (
      <Container>
        <Stack.Screen options={headerOptions} />
        <View className="flex-1 items-center justify-center gap-3 px-6">
          <Text className="text-muted-foreground text-center">
            {isError ? 'Não foi possível carregar a proposta.' : 'Proposta não encontrada'}
          </Text>
          {isError && (
            <Pressable onPress={() => refetch()} className="px-4 py-2 rounded-lg bg-primary">
              <Text className="text-primary-foreground font-semibold">Tentar novamente</Text>
            </Pressable>
          )}
        </View>
      </Container>
    )
  }

  const clientName = proposal.client.tradeName || proposal.client.name
  const total = proposal.finalPrice ?? proposal.totalPrice
  const canSeePrices = total != null
  const lockedByOther =
    proposal.editLock && proposal.editLock.userName !== session?.user.name
      ? proposal.editLock.userName
      : null
  const canDecide =
    DECISION_ROLES.includes(session?.user.role ?? '') && proposal.isCurrentRevision

  const confirmChange = (status: ProposalStatus.Aprovada | ProposalStatus.Reprovada) => {
    const approving = status === ProposalStatus.Aprovada
    Alert.alert(
      approving ? 'Aprovar proposta?' : 'Reprovar proposta?',
      `${proposal.displayCode} · ${clientName}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: approving ? 'Aprovar' : 'Reprovar',
          style: approving ? 'default' : 'destructive',
          onPress: () => changeStatus.mutate({ proposal, status }),
        },
      ],
    )
  }

  return (
    <Container>
      <Stack.Screen options={headerOptions} />
      <View className="px-4 pt-4 pb-8 gap-5">
        {/* Header: cliente e status */}
        <View className="bg-card border border-border rounded-xl p-4 gap-2">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1">
              <Text className="text-xl font-bold text-foreground">{clientName}</Text>
              {proposal.client.tradeName && proposal.client.name !== proposal.client.tradeName ? (
                <Text className="text-xs text-muted-foreground">{proposal.client.name}</Text>
              ) : null}
            </View>
            <ProposalStatusBadge status={proposal.status} size="md" />
          </View>
          <Text className="text-sm text-muted-foreground">
            {proposal.displayCode} · {PROPOSAL_STAGE_LABEL[proposal.stage] ?? ''}
          </Text>
          <Text className="text-xs text-muted-foreground">
            Criada em {new Date(proposal.createdAt).toLocaleDateString('pt-BR')} por{' '}
            {proposal.userName}
            {proposal.client.city ? ` · ${proposal.client.city}/${proposal.client.state}` : ''}
          </Text>
          {!proposal.isCurrentRevision && (
            <Text className="text-xs font-medium text-warning">
              Esta é uma revisão antiga da proposta.
            </Text>
          )}
        </View>

        {/* Itens e serviços */}
        <View className="gap-3">
          <Text className="text-lg font-semibold text-foreground">
            Serviços ({proposal.items.reduce((n, i) => n + i.services.length, 0)})
          </Text>
          {proposal.items.length === 0 && (
            <Text className="text-sm text-muted-foreground">Nenhum item na proposta.</Text>
          )}
          {proposal.items.map((item) => (
            <View key={item.id} className="bg-card border border-border rounded-xl p-4 gap-3">
              <View className="flex-row items-start justify-between gap-3">
                <View className="flex-1">
                  <Text className="text-sm font-semibold text-foreground">
                    {item.equipmentName}
                  </Text>
                  <Text className="text-xs text-muted-foreground">
                    {[item.manufacturerName, item.equipmentModel].filter(Boolean).join(' - ')}
                    {item.equipmentQuantity > 1 ? ` · ${item.equipmentQuantity} un.` : ''}
                  </Text>
                </View>
                {item.subtotal != null && (
                  <Text className="text-sm font-semibold text-foreground">
                    {formatCurrency(item.subtotal)}
                  </Text>
                )}
              </View>
              {item.services.map((service) => (
                <View
                  key={service.id}
                  className="flex-row items-start justify-between gap-3 border-t border-border pt-2"
                >
                  <View className="flex-1">
                    <Text className="text-sm text-foreground">{service.description}</Text>
                    <Text className="text-xs text-muted-foreground">
                      {service.type === ProposalServiceType.Externo ? 'Externo' : 'Interno'} ·{' '}
                      {service.deadlineDays} dia{service.deadlineDays !== 1 ? 's' : ''}
                    </Text>
                  </View>
                  {service.lineTotal != null && (
                    <Text className="text-sm text-foreground">
                      {formatCurrency(service.lineTotal)}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          ))}
        </View>

        {/* Total destacado */}
        {canSeePrices && (
          <View className="bg-primary/10 border border-primary/30 rounded-xl p-4 gap-1">
            {proposal.discountAmount ? (
              <Text className="text-xs text-muted-foreground">
                Subtotal {formatCurrency(proposal.totalPrice ?? 0)} · Desconto{' '}
                {formatCurrency(proposal.discountAmount)}
              </Text>
            ) : null}
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-semibold text-foreground">Total</Text>
              <Text className="text-2xl font-bold text-primary">{formatCurrency(total)}</Text>
            </View>
          </View>
        )}

        {/* Ações rápidas */}
        {canDecide && (
          <View className="gap-3">
            {lockedByOther && (
              <Text className="text-xs text-warning text-center">
                {lockedByOther} está editando esta proposta agora.
              </Text>
            )}
            <View className="flex-row gap-3">
              <DecisionButton
                label="Reprovar"
                icon="close-circle"
                tone="danger"
                disabled={changeStatus.isPending || proposal.status === ProposalStatus.Reprovada}
                loading={changeStatus.isPending && changeStatus.variables?.status === ProposalStatus.Reprovada}
                onPress={() => confirmChange(ProposalStatus.Reprovada)}
              />
              <DecisionButton
                label="Aprovar"
                icon="checkmark-circle"
                tone="success"
                disabled={changeStatus.isPending || proposal.status === ProposalStatus.Aprovada}
                loading={changeStatus.isPending && changeStatus.variables?.status === ProposalStatus.Aprovada}
                onPress={() => confirmChange(ProposalStatus.Aprovada)}
              />
            </View>
          </View>
        )}

        <Pressable
          onPress={() => router.navigate('/(drawer)/(tabs)/proposals')}
          className="bg-card border border-border rounded-xl py-3 items-center"
        >
          <View className="flex-row items-center gap-2">
            <StyledIonicons name="arrow-back" size={18} className="text-primary" />
            <Text className="text-primary font-semibold">Voltar para a lista</Text>
          </View>
        </Pressable>
      </View>
    </Container>
  )
}

function DecisionButton({
  label,
  icon,
  tone,
  disabled,
  loading,
  onPress,
}: {
  label: string
  icon: keyof typeof Ionicons.glyphMap
  tone: 'success' | 'danger'
  disabled?: boolean
  loading?: boolean
  onPress: () => void
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={cn(
        'flex-1 flex-row items-center justify-center gap-2 rounded-xl py-4',
        tone === 'success' ? 'bg-green-600' : 'bg-red-600',
        disabled && 'opacity-40',
      )}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Ionicons name={icon} size={22} color="#fff" />
      )}
      <Text className="text-base font-bold text-white">{label}</Text>
    </Pressable>
  )
}
