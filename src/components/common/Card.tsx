/**
 * Card Component
 * Styled card with consistent shadows and padding
 */

import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/styles';
import { AppShadows, BorderRadius, Spacing } from '@/styles';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'none' | 'small' | 'medium' | 'large';
  style?: ViewStyle;
}

export function Card({
  children,
  variant = 'default',
  padding = 'medium',
  style,
}: CardProps) {
  const { colors } = useAppTheme();

  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'elevated':
        return {
          ...AppShadows.lg,
        };
      case 'outlined':
        return {
          borderWidth: 1,
          borderColor: colors.border.default,
        };
      default:
        return {
          ...AppShadows.md,
        };
    }
  };

  const getPaddingStyle = (): ViewStyle => {
    switch (padding) {
      case 'none':
        return { padding: 0 };
      case 'small':
        return { padding: Spacing.sm };
      case 'large':
        return { padding: Spacing.lg };
      default:
        return { padding: Spacing.md };
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background.card },
        getVariantStyle(),
        getPaddingStyle(),
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.lg,
  },
});
