/**
 * EmptyState Component
 * Reusable empty state with icon, title, and optional action
 */

import { AppShadows, BorderRadius, Dimensions, Spacing, TextStyles, useAppTheme } from '@/styles';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

export interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  iconBackgroundColor?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function EmptyState({
  icon = 'folder-open-outline',
  iconColor,
  iconBackgroundColor,
  title,
  description,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  const { colors } = useAppTheme();

  const defaultIconColor = iconColor ?? colors.text.tertiary;
  const defaultIconBg = iconBackgroundColor ?? colors.background.tertiary;

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.iconContainer, { backgroundColor: defaultIconBg }]}>
        <Ionicons name={icon} size={Dimensions.icon.xxl} color={defaultIconColor} />
      </View>
      <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>
      {description && (
        <Text style={[styles.description, { color: colors.text.tertiary }]}>{description}</Text>
      )}
      {actionLabel && onAction && (
        <Pressable
          onPress={onAction}
          style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
        >
          <Text style={styles.actionText}>{actionLabel}</Text>
        </Pressable>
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
  description: {
    ...TextStyles.body,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  actionButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
  },
  actionText: {
    ...TextStyles.button,
    color: '#FFFFFF',
  },
});
