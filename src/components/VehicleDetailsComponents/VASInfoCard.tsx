/**
 * VASInfoCard Component
 * Card displaying VAS information (Extended Warranty, Battery, Tyres)
 */

import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { DisplayBadge, LeadStatus } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

export interface VASInfoCardProps {
  title: string;
  subtitle: string;
  icon?: keyof typeof Ionicons.glyphMap;
  leadStatus?: LeadStatus;
  displayBadge?: DisplayBadge;
  onConvert?: () => void;
  isConverting?: boolean;
  /** Marked by Convert before Submit: the lead will be created as Confirmed. */
  isPendingConvert?: boolean;
  onPress?: () => void;
  detailData?: Record<string, any> | null;
}

export function VASInfoCard({ 
  title, 
  subtitle, 
  icon = 'star',
  leadStatus,
  displayBadge,
  onConvert,
  isConverting = false,
  isPendingConvert = false,
  onPress,
  detailData,
}: VASInfoCardProps) {
  const { colors } = useAppTheme();
  const getBadgeConfig = () => {
    if (isPendingConvert) {
      return { text: 'Confirm on submit', backgroundColor: colors.brand.primary, textColor: colors.text.inverse };
    }
    switch (displayBadge) {
      case 'recommended':
        return { text: 'Recommended', backgroundColor: colors.semantic.success, textColor: colors.text.inverse };
      case 'confirmed':
        return { text: 'Converted', backgroundColor: colors.text.primary, textColor: colors.text.inverse };
      default:
        return { text: 'Not Recommended', backgroundColor: colors.semantic.error, textColor: colors.text.inverse };
    }
  };

  const badgeConfig = getBadgeConfig();

  return (
    <Pressable 
      style={({ pressed }) => [styles.card, { backgroundColor: pressed ? colors.background.tertiary : colors.background.card, borderColor: colors.border.default }]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Ionicons name={icon} size={20} color={colors.brand.primary} />
          <View style={styles.textContainer}>
            <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>
            <Text style={[styles.subtitle, { color: colors.text.tertiary }]}>{subtitle}</Text>
          </View>
          {onPress && (
            <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} style={styles.chevron} />
          )}
        </View>
        <View style={[styles.badge, { backgroundColor: badgeConfig.backgroundColor }]}>
          <Text style={[styles.badgeText, { color: badgeConfig.textColor }]}>
            {badgeConfig.text}
          </Text>
        </View>
      </View>
      
      <View style={styles.footer}>
        <Text style={[styles.date, { color: colors.text.tertiary }]}>{subtitle}</Text>
        {displayBadge !== 'confirmed' && (
          <Pressable 
            onPress={onConvert} 
            style={[styles.convertButton, { backgroundColor: colors.brand.primary }, isConverting && styles.convertButtonDisabled]}
            disabled={isConverting}
          >
            {isConverting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.convertButtonText}>{isPendingConvert ? 'Undo' : 'Convert'}</Text>
            )}
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  cardPressed: {
    opacity: 0.8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  chevron: {
    marginLeft: Spacing.xs,
  },
  textContainer: {
    marginLeft: Spacing.sm,
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 13,
  },
  convertButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  convertButtonDisabled: {
    opacity: 0.7,
  },
  convertButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
