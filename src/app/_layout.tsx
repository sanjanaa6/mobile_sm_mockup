import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth, useAuthListener } from '@/hooks/useAuth';
import { useTokenRefresh } from '@/hooks/useTokenRefresh';
import ErrorBoundary from '@/shared/components/ErrorBoundary';
import OfflineBanner from '@/shared/components/OfflineBanner';
import { AppProviders } from '@app/providers';

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const { user, isAuthenticated, isLoading } = useAuth();

  // Handle auth-based navigation only after the root navigator has mounted
  useEffect(() => {
    if (!rootNavigationState?.key || isLoading) return;

    const segment = segments[0] as string | undefined;
    const inAuthGroup = segment === '(tabs)' || segment === '(drawer)';
    const inLoginSignup = segment === 'login' || segment === 'signup';

    if (!isAuthenticated && inAuthGroup) {
      const timer = setTimeout(() => router.replace('/login'), 0);
      return () => clearTimeout(timer);
    }
    if (isAuthenticated && inLoginSignup) {
      const role = user?.role;
      const timer = setTimeout(() => {
        if (role === 'Secondary PIC' || role === 'Branch PIC' || role === 'Team Lead') {
          router.replace('/(tabs)/role-workspace' as any);
        } else {
          router.replace('/(tabs)/dashboard');
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [rootNavigationState?.key, isAuthenticated, isLoading, segments, router, user?.role]);

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <OfflineBanner />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="signup" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
        <Stack.Screen name="lead-editor" options={{ headerShown: false }} />
        <Stack.Screen 
          name="vehicle-details" 
          options={{ 
            headerShown: false,
          }} 
        />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  // Initialize auth listener at root level
  useAuthListener();
  
  // Initialize proactive token refresh
  useTokenRefresh();

  return (
    <ErrorBoundary>
      <AppProviders>
        <RootLayoutNav />
      </AppProviders>
    </ErrorBoundary>
  );
}
