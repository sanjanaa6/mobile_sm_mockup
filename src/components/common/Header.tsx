/**
 * Header Component
 * Reusable header with back button, title, and optional actions
 */

import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useAppTheme } from '@/styles';
import { AppShadows, Dimensions, Spacing, TextStyles } from '@/styles';

export interface HeaderProps {
  title: string;
  showBackButton?: boolean;
  onBackPress?: () => void;
  rightElement?: React.ReactNode;
  rightText?: string;
  onRightPress?: () => void;
  style?: ViewStyle;
}

export function Header({
  title,
  showBackButton = false,
  onBackPress,
  rightElement,
  rightText,
  onRightPress,
  style,
}: HeaderProps) {
  const router = useRouter();
  const { colors } = useAppTheme();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      router.back();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.header.background }, style]}>
      <View style={styles.leftSection}>
        {showBackButton && (
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={Dimensions.icon.lg} color={colors.header.icon} />
          </Pressable>
        )}
      </View>

      <View style={styles.titleSection}>
        <Text style={[styles.title, { color: colors.header.text }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={styles.rightSection}>
        {rightElement}
        {rightText && !rightElement && (
          <Pressable onPress={onRightPress} style={styles.rightTextButton}>
            <Text style={[styles.rightText, { color: colors.header.text }]}>{rightText}</Text>
          </Pressable>
        )}
        {!rightElement && !rightText && <View style={styles.placeholder} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    height: Dimensions.header.medium,
  },
  leftSection: {
    flex: 1,
    alignItems: 'flex-start',
  },
  titleSection: {
    flex: 3,
    alignItems: 'center',
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
  },
  backButton: {
    padding: Spacing.xs,
    marginLeft: -Spacing.xs,
  },
  title: {
    ...TextStyles.h5,
    fontWeight: '600',
  },
  placeholder: {
    width: Dimensions.icon.lg,
  },
  rightTextButton: {
    padding: Spacing.xs,
  },
  rightText: {
    ...TextStyles.label,
    fontWeight: '600',
  },
});
