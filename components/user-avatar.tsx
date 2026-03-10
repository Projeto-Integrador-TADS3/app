import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';
import { withUniwind } from 'uniwind';

import { useSession } from '@/contexts/auth-context';

const StyledIonicons = withUniwind(Ionicons);

export function UserAvatar() {
  const { session } = useSession();

  if (!session?.user) {
    return null;
  }

  // Format CPF for display
  const formatCPF = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  return (
    <View className="p-4 border-b border-divider">
      <View className="flex-row items-center gap-3">
        <View className="w-12 h-12 bg-primary/10 rounded-full items-center justify-center">
          <StyledIonicons name="person" size={24} className="text-primary" />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground" numberOfLines={1}>
            {session.user.name}
          </Text>
          <Text className="text-sm text-muted-foreground">
            {formatCPF(session.user.cpf)}
          </Text>
        </View>
      </View>
    </View>
  );
}
