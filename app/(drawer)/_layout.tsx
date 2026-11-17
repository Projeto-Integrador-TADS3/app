import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { DrawerContentComponentProps, DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { useThemeColor } from "heroui-native";
import React, { useCallback } from "react";
import { Platform, Pressable, Text } from "react-native";
import * as Haptics from "expo-haptics";

import { UserAvatar } from "@/components/user-avatar";
import { useSession } from "@/contexts/auth-context";
import { useUIStore } from "@/stores/ui-store";

function useSignOutHandler() {
  const { signOut } = useSession();

  return useCallback(() => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    signOut();
  }, [signOut]);
}

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const handleSignOut = useSignOutHandler();
  const themeColorForeground = useThemeColor("foreground");

  return (
    <DrawerContentScrollView {...props}>
      <UserAvatar />
      <DrawerItemList {...props} />
      <Pressable
        onPress={handleSignOut}
        className="flex-row items-center gap-3 px-4 py-3 mt-2 mx-3 rounded-lg bg-destructive/10"
      >
        <Ionicons name="log-out-outline" size={22} color={themeColorForeground} />
        <Text style={{ color: themeColorForeground }} className="text-sm font-medium">
          Sair
        </Text>
      </Pressable>
    </DrawerContentScrollView>
  );
}

function DrawerLayout() {
  const router = useRouter();
  const handleSignOut = useSignOutHandler();
  const themeColorForeground = useThemeColor("foreground");
  const themeColorBackground = useThemeColor("background");

  const renderSignOutButton = useCallback(() => (
    <Pressable onPress={handleSignOut} className="mr-4">
      <Ionicons name="log-out-outline" size={24} color={themeColorForeground} />
    </Pressable>
  ), [handleSignOut, themeColorForeground]);

  const renderBackButton = useCallback(() => (
    <Pressable
      onPress={() => {
        const exitGuard = useUIStore.getState().exitGuard;
        if (exitGuard) exitGuard(() => router.back());
        else router.back();
      }}
      className="ml-3"
    >
      <Ionicons name="arrow-back" size={24} color={themeColorForeground} />
    </Pressable>
  ), [router, themeColorForeground]);

  return (
    <Drawer
      drawerContent={CustomDrawerContent}
      screenOptions={{
        headerTintColor: themeColorForeground,
        headerStyle: { backgroundColor: themeColorBackground },
        headerTitleStyle: {
          fontWeight: "600",
          color: themeColorForeground,
        },
        drawerStyle: { backgroundColor: themeColorBackground },
        drawerActiveTintColor: themeColorForeground,
        drawerInactiveTintColor: themeColorForeground,
        drawerLabelStyle: { color: themeColorForeground },
      }}
    >
      <Drawer.Screen
        name="index"
        options={{
          headerTitle: "Home",
          drawerItemStyle: { display: "none" },
          headerRight: renderSignOutButton,
        }}
      />
      <Drawer.Screen
        name="(tabs)"
        options={{
          headerTitle: "Equipamentos",
          drawerLabel: ({ color, focused }) => (
            <Text style={{ color: focused ? color : themeColorForeground }}>Equipamentos</Text>
          ),
          drawerIcon: ({ size, color, focused }) => (
            <Ionicons
              name="construct-outline"
              size={size}
              color={focused ? color : themeColorForeground}
            />
          ),
        }}
      />
      <Drawer.Screen
        name="critical-analyses/index"
        options={{
          headerTitle: "Análises Críticas",
          drawerLabel: ({ color, focused }) => (
            <Text style={{ color: focused ? color : themeColorForeground }}>Análises Críticas</Text>
          ),
          drawerIcon: ({ size, color, focused }) => (
            <Ionicons
              name="shield-checkmark-outline"
              size={size}
              color={focused ? color : themeColorForeground}
            />
          ),
        }}
      />
      <Drawer.Screen
        name="equipments/new"
        options={{
          headerShown: true,
          headerTitle: "Novo Equipamento",
          headerLeft: renderBackButton,
          drawerItemStyle: { display: "none" },
        }}
      />
      <Drawer.Screen
        name="equipments/[id]/edit"
        options={{
          headerShown: true,
          headerTitle: "Editar Equipamento",
          headerLeft: renderBackButton,
          drawerItemStyle: { display: "none" },
        }}
      />
      <Drawer.Screen
        name="equipments/[id]/services/new"
        options={{
          headerShown: true,
          headerTitle: "Novo Serviço",
          drawerItemStyle: { display: "none" },
        }}
      />
      <Drawer.Screen
        name="equipments/[id]/services/[serviceId]/edit"
        options={{
          headerShown: true,
          headerTitle: "Editar Serviço",
          drawerItemStyle: { display: "none" },
        }}
      />
    </Drawer>
  );
}

export default DrawerLayout;
