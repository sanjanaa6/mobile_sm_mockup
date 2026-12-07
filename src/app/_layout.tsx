import { GluestackUIProvider } from '@gluestack-ui/themed';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuth } from '@/store/authStore';
import { config } from '../../gluestack-ui.config';

function RootNavigator() {
  const { isAuthenticated, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    if (!rootNavigationState?.key) return;

    const currentRoute = segments[0] as string | undefined;
    if (!isAuthenticated && currentRoute !== 'login') {
      const timer = setTimeout(() => router.replace('/login'), 0);
      return () => clearTimeout(timer);
    }
    if (isAuthenticated && (currentRoute === 'login' || currentRoute === undefined)) {
      const isAdminShell =
        user?.policyKind === 'superadmin' ||
        user?.policyKind === 'branch_admin' ||
        user?.policyKind === 'module_manager' ||
        user?.policyKind === 'pic' ||
        user?.systemRole === 'Team Lead';
      const target = isAdminShell
        ? '/(superadmin)/dashboard'
        : user?.systemRole === 'Finance'
          ? '/(superadmin)/payouts'
          : user?.policyKind === 'service_advisor'
            ? '/(sa)/dashboard'
            : '/home';
      const timer = setTimeout(() => router.replace(target), 0);
      return () => clearTimeout(timer);
    }
  }, [rootNavigationState?.key, isAuthenticated, user?.policyKind, user?.systemRole, segments, router]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="home" />
      <Stack.Screen name="(sa)" />
      <Stack.Screen name="sa/vehicle-details" />
      <Stack.Screen name="(superadmin)" />
      <Stack.Screen name="superadmin/lead-details" />
      <Stack.Screen name="superadmin/configuration" />
      <Stack.Screen name="superadmin/reports" />
      <Stack.Screen name="superadmin/audit-log" />
      <Stack.Screen name="superadmin/settings" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GluestackUIProvider config={config}>
        <RootNavigator />
        <StatusBar style="dark" />
      </GluestackUIProvider>
    </SafeAreaProvider>
  );
}
