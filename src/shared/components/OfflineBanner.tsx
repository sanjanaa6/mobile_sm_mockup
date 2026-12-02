import { theme } from '@/shared/config/theme';
import { useNetworkStatus } from '@/shared/hooks/useNetworkStatus';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * OfflineBanner - Displays a banner when user is offline
 * 
 * @example
 * ```tsx
 * <OfflineBanner />
 * ```
 */
export function OfflineBanner() {
  const { isOffline } = useNetworkStatus();

  if (!isOffline) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>📡</Text>
      <Text style={styles.text}>No Internet Connection</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.error[600],
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  icon: {
    fontSize: 16,
    marginRight: theme.spacing.xs,
  },
  text: {
    color: theme.colors.white,
    fontSize: theme.typography.fontSizes.sm,
    fontWeight: theme.typography.fontWeights.medium,
  },
});

export default OfflineBanner;
