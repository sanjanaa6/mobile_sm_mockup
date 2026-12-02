/**
 * DamageImageCard Component
 * Card displaying single damage view with image and status
 */

import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { DentImage } from '@/types/vehicle';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export interface DamageImageCardProps {
  dentImage: DentImage;
  onImagePress?: (image: DentImage) => void;
}

const VIEW_LABELS: Record<string, string> = {
  front: 'Front View',
  rear: 'Back View',
  left: 'Left View',
  right: 'Right View',
};

export function DamageImageCard({ dentImage, onImagePress }: DamageImageCardProps) {
  const { colors } = useAppTheme();
  const viewLabel = VIEW_LABELS[dentImage.image_direction] || dentImage.image_direction;
  const damageLabel = dentImage.has_damage ? 'Damage' : 'No Damage';
  const damageColor = dentImage.has_damage ? colors.semantic.error : colors.semantic.success;
  const badgeBg = dentImage.has_damage ? colors.leadStatus.HOT.bg : colors.leadType.EXTERNAL.bg;

  const handlePress = () => {
    if (onImagePress) {
      onImagePress(dentImage);
    }
  };

  return (
    <Pressable style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.default }]} onPress={handlePress}>
      <Image
        source={{ uri: dentImage.image_url }}
        style={styles.image}
        contentFit="cover"
        recyclingKey={`damage-card-${dentImage.id}`}
      />
      <View style={[styles.badge, { backgroundColor: badgeBg }]}>
        <Text style={[styles.badgeText, { color: damageColor }]}>
          {damageLabel}
        </Text>
      </View>
      <View style={styles.labelContainer}>
        <Text style={styles.label}>{viewLabel}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    position: 'relative',
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  labelContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: Spacing.sm,
    alignItems: 'center',
  },
  label: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
