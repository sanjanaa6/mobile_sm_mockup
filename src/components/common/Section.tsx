/**
 * Section Component
 * Reusable section wrapper with title and optional description
 */

import React from 'react';
import { StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/styles';
import { Spacing, TextStyles } from '@/styles';

export interface SectionProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  style?: ViewStyle;
  titleStyle?: TextStyle;
}

export function Section({
  title,
  description,
  children,
  style,
  titleStyle,
}: SectionProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, style]}>
      {(title || description) && (
        <View style={styles.header}>
          {title && (
            <Text style={[styles.title, { color: colors.text.primary }, titleStyle]}>{title}</Text>
          )}
          {description && (
            <Text style={[styles.description, { color: colors.text.tertiary }]}>{description}</Text>
          )}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.md,
  },
  title: {
    ...TextStyles.h5,
    marginBottom: Spacing.xs,
  },
  description: {
    ...TextStyles.bodySmall,
  },
});
