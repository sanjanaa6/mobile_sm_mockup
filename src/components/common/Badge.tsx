/**
 * Badge Component
 * Status badge for leads and other indicators
 */

import { BorderRadius, Spacing, TextStyles, useAppTheme } from '@/styles';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';

export interface BadgeProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  size?: 'small' | 'medium';
  style?: ViewStyle;
}

export function Badge({
  label,
  color,
  backgroundColor,
  size = 'medium',
  style,
}: BadgeProps) {
  const { colors } = useAppTheme();

  const bgColor = backgroundColor ?? colors.semantic.info;
  const textColor = color ?? colors.text.inverse;

  return (
    <View
      style={[
        styles.container,
        size === 'small' ? styles.small : styles.medium,
        { backgroundColor: bgColor },
        style,
      ]}
    >
      <Text
        style={[
          size === 'small' ? styles.smallText : styles.mediumText,
          { color: textColor },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.md,
    alignSelf: 'flex-start',
  },
  small: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  medium: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  smallText: {
    ...TextStyles.caption,
    fontWeight: '600',
  },
  mediumText: {
    ...TextStyles.labelSmall,
    fontWeight: '600',
  },
});
