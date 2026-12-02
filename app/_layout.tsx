import "@/global.css";
import { Redirect, Stack, useSegments } from "expo-router";
import { HeroUINativeProvider } from "heroui-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { QueryClientProvider } from "@tanstack/react-query";
import { Text } from "react-native";

import { AppThemeProvider } from "@/contexts/app-theme-context";
import { AuthProvider, useSession } from "@/contexts/auth-context";
import { queryClient } from "@/lib/react-query";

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
  const segments = useSegments();
  const isSignInRoute = segments[0] === "sign-in";

  if (isLoading) {
    return <Text className="flex-1 items-center justify-center bg-background text-foreground">Carregando...</Text>;
  }

  if (!session) {
    if (!isSignInRoute) {
      return <Redirect href="/sign-in" />;
    }

    return <UnauthenticatedStack />;
  }

  if (isSignInRoute) {
    return <Redirect href="/" />;
  }

  return <AuthenticatedStack />;
}

export default function Layout() {
  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  );
}
