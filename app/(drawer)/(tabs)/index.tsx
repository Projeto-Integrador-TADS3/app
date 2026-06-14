import { Ionicons } from "@expo/vector-icons";
import { Card, useThemeColor } from "heroui-native";
import { Text, View } from "react-native";

import { Container } from "@/components/container";

export default function Home() {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");

  return (
    <Container className="p-6" style={{ backgroundColor: background }}>
      <View className="flex-1 justify-center">
        <View className="absolute -top-10 -right-8 h-36 w-36 rounded-full bg-primary/15" />
        <View className="absolute bottom-16 -left-12 h-44 w-44 rounded-full bg-foreground/5" />

        <Card variant="secondary" className="p-6 rounded-3xl border border-border overflow-hidden">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary">
                <Ionicons name="construct" size={24} color="#ffffff" />
              </View>
              <View>
                <Text className="text-sm font-medium text-muted-foreground">PI App</Text>
                <Text className="text-2xl font-bold text-foreground">Painel inicial</Text>
              </View>
            </View>

            <View className="rounded-full bg-primary/10 px-3 py-1">
            </View>
          </View>

          <Text className="text-base leading-6 text-muted-foreground mb-6">
            A área principal da aplicação está sendo preparada. Enquanto isso, você já pode
            navegar pelos equipamentos, fabricantes e cadastros disponíveis no menu lateral.
          </Text>

          <View className="gap-3">
            <View className="flex-row items-center gap-3 rounded-2xl bg-card px-4 py-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15">
                <Ionicons name="checkmark-circle" size={18} color="#16a34a" />
              </View>
              <Text className="flex-1 text-sm text-foreground">
                Cadastro e edição de equipamentos já disponíveis.
              </Text>
            </View>

            <View className="flex-row items-center gap-3 rounded-2xl bg-card px-4 py-3">
              <View className="h-8 w-8 items-center justify-center rounded-full bg-sky-500/15">
                <Ionicons name="layers-outline" size={18} color="#0284c7" />
              </View>
              <Text className="flex-1 text-sm text-foreground">
                Novas telas e indicadores serão adicionados em breve.
              </Text>
            </View>
          </View>

          <View className="mt-6 rounded-2xl bg-primary/5 px-4 py-4 border border-primary/10">
            <Text className="text-sm font-semibold text-foreground mb-1">Próxima etapa</Text>
            <Text className="text-sm leading-5 text-muted-foreground">
              Esta tela vai concentrar os atalhos e métricas principais da solução.
            </Text>
          </View>
        </Card>
      </View>
    </Container>
  );
}
