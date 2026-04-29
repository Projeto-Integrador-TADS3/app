import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Drawer } from "expo-router/drawer";
import { DrawerContentComponentProps, DrawerContentScrollView, DrawerItemList } from "@react-navigation/drawer";
import { useThemeColor } from "heroui-native";
import React, { useCallback } from "react";
import { Platform, Pressable, Text } from "react-native";
import * as Haptics from "expo-haptics";

import { ThemeToggle } from "@/components/theme-toggle";
import { UserAvatar } from "@/components/user-avatar";
import { useSession } from "@/contexts/auth-context";

function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { signOut } = useSession();
  const router = useRouter();
  const themeColorForeground = useThemeColor("foreground");

  const handleSignOut = useCallback(() => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    signOut();
    router.replace("/sign-in");
  }, [signOut, router]);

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
  const { signOut } = useSession();
  const themeColorForeground = useThemeColor("foreground");
  const themeColorBackground = useThemeColor("background");

  const renderThemeToggle = useCallback(() => <ThemeToggle />, []);

  const handleSignOut = useCallback(() => {
    if (Platform.OS === "ios") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    signOut();
    router.replace("/sign-in");
  }, [signOut, router]);

  const renderSignOutButton = useCallback(() => (
    <Pressable onPress={handleSignOut} className="mr-4">
      <Ionicons name="log-out-outline" size={24} color={themeColorForeground} />
    </Pressable>
  ), [handleSignOut, themeColorForeground]);

  const renderBackButton = useCallback(() => (
    <Pressable onPress={() => router.back()} className="ml-3">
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
        headerRight: renderThemeToggle,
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
          headerTitle: "Tabs",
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
        name="manufacturers"
        options={{
          headerTitle: "Fabricantes",
          drawerLabel: ({ color, focused }) => (
            <Text style={{ color: focused ? color : themeColorForeground }}>Fabricantes</Text>
          ),
          drawerIcon: ({ size, color, focused }) => (
            <Ionicons
              name="business-outline"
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
          headerLeft: renderBackButton,
          drawerItemStyle: { display: "none" },
        }}
      />
      <Drawer.Screen
        name="equipments/[id]/services/[serviceId]/edit"
        options={{
          headerShown: true,
          headerTitle: "Editar Serviço",
          headerLeft: renderBackButton,
          drawerItemStyle: { display: "none" },
        }}
      />
    </Drawer>
  );
}

export default DrawerLayout;
