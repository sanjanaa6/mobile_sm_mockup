/**
 * VehicleHeader Component
 * Header section showing registration number and vehicle info
 */

import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { VehicleInfo } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface VehicleHeaderProps {
  vehicle: VehicleInfo;
}

export function VehicleHeader({ vehicle }: VehicleHeaderProps) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.container, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
      <View style={[styles.iconContainer, { backgroundColor: colors.background.tertiary }]}>
        <Ionicons name="camera" size={32} color={colors.brand.primary} />
      </View>
      
      <View style={styles.content}>
        <Text style={[styles.registrationNumber, { color: colors.text.primary }]}>{vehicle.registration_number}</Text>
        <Text style={[styles.vehicleModel, { color: colors.text.primary }]} numberOfLines={2}>
          {vehicle.model}
        </Text>
        {vehicle.make && (
          <Text style={[styles.vehicleMake, { color: colors.text.tertiary }]} numberOfLines={1}>
            {vehicle.make}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: Spacing.lg,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  registrationNumber: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  vehicleModel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  vehicleMake: {
    fontSize: 12,
  },
});
