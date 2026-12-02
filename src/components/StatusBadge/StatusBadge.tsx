import { useAppTheme } from "@/styles";
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

export type BadgeStatus =
  | "Active"
  | "Not Recommended"
  | "Recommended"
  | "Accuracy Check"
  | "Healthy"
  | "Hot"
  | "Target"
  | "Warm"
  | "Cold";

export interface StatusBadgeProps {
  status: BadgeStatus | string;
  style?: ViewStyle;
}

export function StatusBadge({ status, style }: StatusBadgeProps) {
  const { colors } = useAppTheme();
  const badgeColors = ({
    Active: { bg: colors.leadType.EXTERNAL.bg, text: colors.semantic.success },
    Recommended: { bg: colors.leadType.EXTERNAL.bg, text: colors.semantic.success },
    Healthy: { bg: colors.leadType.EXTERNAL.bg, text: colors.semantic.success },
    'Not Recommended': { bg: colors.leadStatus.HOT.bg, text: colors.semantic.error },
    'Accuracy Check': { bg: colors.leadStatus.TARGET.bg, text: colors.leadStatus.TARGET.text },
    Hot: { bg: colors.leadStatus.HOT.bg, text: colors.semantic.error },
    Target: { bg: colors.leadStatus.TARGET.bg, text: colors.leadStatus.TARGET.text },
    Warm: { bg: colors.leadStatus.WARM.bg, text: colors.leadStatus.WARM.text },
    Cold: { bg: colors.background.tertiary, text: colors.text.secondary },
  } as Record<string, { bg: string; text: string }>)[status] ?? { bg: colors.background.tertiary, text: colors.text.secondary };

  return (
    <View style={[styles.badge, { backgroundColor: badgeColors.bg }, style]}>
      <Text style={[styles.badgeText, { color: badgeColors.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "600",
  },
});
