import { Ionicons } from "@expo/vector-icons";
import { Card, useThemeColor } from "heroui-native";
import { ActivityIndicator, RefreshControl, Text, View } from "react-native";

import { Container } from "@/components/container";
import { useSession } from "@/contexts/auth-context";
import { useDashboardSummary } from "@/hooks/use-dashboard";
import { formatCurrency } from "@/lib/format-currency";

const isEngenheiro = (role?: string) => role === "Engenheiro";

function MetricTile({
  icon,
  label,
  value,
  hint,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <View className="w-1/2 p-1.5">
      <Card variant="secondary" className="rounded-2xl border border-border p-4">
        <Ionicons name={icon} size={18} className="text-primary" />
        <Text className="mt-2 text-xs text-muted-foreground">{label}</Text>
        <Text className="mt-0.5 text-xl font-bold text-foreground">{value}</Text>
        {hint && <Text className="mt-0.5 text-[11px] text-muted-foreground">{hint}</Text>}
      </Card>
    </View>
  );
}

export default function Home() {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const { session } = useSession();
  const role = session?.user.role;
  const { data: summary, isLoading, isRefetching, refetch, isError } = useDashboardSummary();

  const displayPrice = (value: number) => (isEngenheiro(role) ? "—" : formatCurrency(value));

  return (
    <Container
      className="p-4"
      style={{ backgroundColor: background }}
      scrollViewProps={{
        refreshControl: <RefreshControl refreshing={isRefetching} onRefresh={refetch} />,
      }}
    >
      <View className="mb-4 flex-row items-center gap-3">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary">
          <Ionicons name="stats-chart" size={22} color="#ffffff" />
        </View>
        <View>
          <Text className="text-sm font-medium text-muted-foreground">PI App</Text>
          <Text className="text-2xl font-bold text-foreground">Painel</Text>
        </View>
      </View>

      {isLoading && (
        <View className="items-center py-12">
          <ActivityIndicator size="large" color={foreground} />
        </View>
      )}

      {!isLoading && isError && (
        <Card variant="secondary" className="rounded-2xl border border-border p-4">
          <Text className="text-sm text-muted-foreground">
            Não foi possível carregar os dados do painel.
          </Text>
        </Card>
      )}

      {!isLoading && summary && (
        <>
          <View className="-m-1.5 flex-row flex-wrap">
            <MetricTile
              icon="document-text"
              label="Propostas"
              value={String(summary.totalProposals)}
              hint={`${summary.issuedProposals} emitidas`}
            />
            <MetricTile
              icon="checkmark-circle"
              label="Aprovadas"
              value={String(summary.approvedProposals)}
              hint={`${summary.rejectedProposals} reprovadas`}
            />
            <MetricTile
              icon="construct"
              label="Equipamentos ativos"
              value={`${summary.activeEquipments}/${summary.totalEquipments}`}
              hint={`${summary.totalServices} serviços`}
            />
            <MetricTile
              icon="layers"
              label="Serviços externos"
              value={String(summary.externalServices)}
              hint={`${summary.internalServices} internos`}
            />
            <MetricTile
              icon="cash"
              label="Valor em propostas"
              value={displayPrice(summary.totalRevenue)}
            />
            <MetricTile
              icon="trending-up"
              label="Receita aprovada"
              value={displayPrice(summary.approvedRevenue)}
            />
          </View>

          <Text className="mb-2 mt-4 text-sm font-semibold text-foreground">
            Propostas recentes
          </Text>
          {summary.recentProposals.length === 0 ? (
            <Card variant="secondary" className="rounded-2xl border border-border p-4">
              <Text className="text-sm text-muted-foreground">Nenhuma proposta recente.</Text>
            </Card>
          ) : (
            <View className="gap-2">
              {summary.recentProposals.map((proposal) => (
                <View
                  key={proposal.id}
                  className="flex-row items-center justify-between rounded-xl border border-border bg-card px-4 py-3"
                >
                  <View className="flex-1 pr-3">
                    <Text className="text-sm font-medium text-foreground" numberOfLines={1}>
                      {proposal.clientName}
                    </Text>
                    <Text className="text-xs text-muted-foreground">
                      {proposal.itemsCount} itens
                    </Text>
                  </View>
                  <Text className="text-sm font-semibold text-foreground">
                    {displayPrice(proposal.totalPrice)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </Container>
  );
}
