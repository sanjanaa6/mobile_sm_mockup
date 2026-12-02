/**
 * LoadingState Component
 * Reusable loading state with spinner and optional message
 */

import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/styles';
import { Spacing, TextStyles } from '@/styles';
import { Loader } from '../Loader';

export interface LoadingStateProps {
  message?: string;
  fullScreen?: boolean;
  style?: ViewStyle;
}

export function LoadingState({
  message = 'Loading...',
  fullScreen = true,
  style,
}: LoadingStateProps) {
  const { colors } = useAppTheme();

  if (fullScreen) {
    return (
      <View style={[styles.fullScreenContainer, { backgroundColor: colors.background.primary }, style]}>
        <Loader size="large" color={colors.brand.primary} />
        {message && <Text style={[styles.message, { color: colors.text.tertiary }]}>{message}</Text>}
      </View>
    );
  }

  return (
    <View style={[styles.inlineContainer, style]}>
      <Loader size="small" color={colors.brand.primary} />
      {message && <Text style={[styles.inlineMessage, { color: colors.text.tertiary }]}>{message}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  inlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  message: {
    ...TextStyles.body,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  inlineMessage: {
    ...TextStyles.bodySmall,
  },
});
