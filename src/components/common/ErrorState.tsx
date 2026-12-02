/**
 * ErrorState Component
 * Reusable error state with icon, message, and retry action
 */

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/styles';
import { AppShadows, BorderRadius, Dimensions, Spacing, TextStyles } from '@/styles';
import { Button } from '../Button';

export interface ErrorStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title?: string;
  message?: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: ViewStyle;
}

export function ErrorState({
  icon = 'alert-circle-outline',
  title = 'Something went wrong',
  message = 'Please try again later',
  retryLabel = 'Retry',
  onRetry,
  style,
}: ErrorStateProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.iconContainer, { backgroundColor: `${colors.semantic.error}15` }]}>
        <Ionicons name={icon} size={Dimensions.icon.xxl} color={colors.semantic.error} />
      </View>
      <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>
      {message && <Text style={[styles.message, { color: colors.text.tertiary }]}>{message}</Text>}
      {retryLabel && onRetry && (
        <Button onPress={onRetry} variant="outline" size="md" style={styles.retryButton}>
          {retryLabel}
        </Button>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...AppShadows.sm,
  },
  title: {
    ...TextStyles.h4,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  message: {
    ...TextStyles.body,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  retryButton: {
    minWidth: 120,
  },
});
