import { Stack } from "expo-router";
import { useThemeColor } from "heroui-native";

export default function EquipmentsLayout() {
  const themeColorForeground = useThemeColor("foreground");
  const themeColorBackground = useThemeColor("background");

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerTintColor: themeColorForeground,
        headerStyle: { backgroundColor: themeColorBackground },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen
        name="[id]"
        options={{
          headerShown: true,
          headerTitle: "Equipamento",
        }}
      />
    </Stack>
  );
}
