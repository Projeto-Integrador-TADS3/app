import "@/global.css";
import { Stack } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { Text } from "react-native";

import { AppThemeProvider } from "@/contexts/app-theme-context";
import { AuthProvider, useSession } from "@/contexts/auth-context";

export const unstable_settings = {
  initialRouteName: "(drawer)",
};

function AuthenticatedStack() {
  return (
    <Stack screenOptions={{}}>
      <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
      <Stack.Screen name="modal" options={{ title: "Modal", presentation: "modal" }} />
    </Stack>
  );
}

function UnauthenticatedStack() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="sign-in" />
    </Stack>
  );
}

function StackLayout() {
  const { session, isLoading } = useSession();

  if (isLoading) {
    return <Text className="flex-1 items-center justify-center bg-background text-foreground">Carregando...</Text>;
  }

  if (!session) {
    return <UnauthenticatedStack />;
  }

  return <AuthenticatedStack />;
}

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <KeyboardProvider>
        <AuthProvider>
          <AppThemeProvider>
            <HeroUINativeProvider>
              <StackLayout />
            </HeroUINativeProvider>
          </AppThemeProvider>
        </AuthProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
