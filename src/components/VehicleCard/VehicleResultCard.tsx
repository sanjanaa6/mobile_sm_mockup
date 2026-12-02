/**
 * VehicleResultCard Component
 * Displays full vehicle details in a card format
 */

import { BorderRadius, Spacing } from '@/theme';
import { useAppTheme } from '@/styles';
import { VehicleDetails } from '@/types/vehicle';
import { Badge, BadgeText, Card, HStack, Text, VStack } from '@gluestack-ui/themed';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet } from 'react-native';

export interface VehicleResultCardProps {
  vehicle: VehicleDetails;
}


export function VehicleResultCard({ vehicle }: VehicleResultCardProps) {
  const { colors } = useAppTheme();
  const getStatusColor = (status: VehicleDetails['status']) => {
    switch (status) {
      case 'active':
        return colors.semantic.success;
      case 'pending':
        return colors.semantic.warning;
      case 'inactive':
        return colors.text.tertiary;
      default:
        return colors.text.secondary;
    }
  };

  const getStatusIcon = (status: VehicleDetails['status']) => {
    const iconColor = getStatusColor(status);
    switch (status) {
      case 'active':
        return <Ionicons name="checkmark-circle" size={16} color={iconColor} />;
      case 'pending':
        return <Ionicons name="alert-circle" size={16} color={iconColor} />;
      case 'inactive':
        return <Ionicons name="close-circle" size={16} color={iconColor} />;
      default:
        return null;
    }
  };

  const getStatusText = (status: VehicleDetails['status']) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'pending':
        return 'Pending';
      case 'inactive':
        return 'Inactive';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Card style={[styles.container, { backgroundColor: colors.background.card }]}>
      {/* Header with plate number and status */}
      <HStack justifyContent="space-between" alignItems="center" style={[styles.header, { borderBottomColor: colors.border.default }]}>
        <VStack>
          <Text style={[styles.plateNumber, { color: colors.text.primary }]}>{vehicle.plateNumber}</Text>
          <Text style={[styles.vehicleModel, { color: colors.text.secondary }]}>{vehicle.vehicleModel}</Text>
        </VStack>
        <Badge
          style={[
            styles.statusBadge,
            { backgroundColor: `${getStatusColor(vehicle.status)}20` },
          ]}
        >
          <HStack space="xs" alignItems="center">
            {getStatusIcon(vehicle.status)}
            <BadgeText style={{ color: getStatusColor(vehicle.status) }}>
              {getStatusText(vehicle.status)}
            </BadgeText>
          </HStack>
        </Badge>
      </HStack>

      {/* Owner info */}
      <VStack space="md" style={styles.content}>
        <HStack space="md" alignItems="center">
          <Ionicons name="person" size={20} color={colors.text.secondary} />
          <VStack>
            <Text style={[styles.label, { color: colors.text.tertiary }]}>Owner</Text>
            <Text style={[styles.value, { color: colors.text.primary }]}>{vehicle.ownerName}</Text>
          </VStack>
        </HStack>

        <HStack space="md" alignItems="center">
          <Ionicons name="calendar" size={20} color={colors.text.secondary} />
          <VStack>
            <Text style={[styles.label, { color: colors.text.tertiary }]}>Registration Date</Text>
            <Text style={[styles.value, { color: colors.text.primary }]}>{formatDate(vehicle.registrationDate)}</Text>
          </VStack>
        </HStack>

        <HStack space="md" alignItems="center">
          <Ionicons name="alert-circle" size={20} color={colors.text.secondary} />
          <VStack>
            <Text style={[styles.label, { color: colors.text.tertiary }]}>Insurance Expiry</Text>
            <Text style={[styles.value, { color: colors.text.primary }]}>{formatDate(vehicle.insuranceExpiry)}</Text>
          </VStack>
        </HStack>

        <HStack space="md" alignItems="center">
          <Ionicons name="time" size={20} color={colors.text.secondary} />
          <VStack>
            <Text style={[styles.label, { color: colors.text.tertiary }]}>Last Service Date</Text>
            <Text style={[styles.value, { color: colors.text.primary }]}>{formatDate(vehicle.lastServiceDate)}</Text>
          </VStack>
        </HStack>
      </VStack>

      {/* Recommended Actions */}
      {vehicle.recommendedActions && vehicle.recommendedActions.length > 0 && (
        <VStack style={[styles.actionsContainer, { borderTopColor: colors.border.default }]}>
          <HStack space="sm" alignItems="center" style={styles.actionsHeader}>
            <Ionicons name="construct" size={16} color={colors.brand.primary} />
            <Text style={[styles.actionsTitle, { color: colors.brand.primary }]}>Recommended Actions</Text>
          </HStack>
          <VStack space="xs" style={styles.actionsList}>
            {vehicle.recommendedActions.map((action, index) => (
              <HStack key={index} space="sm" alignItems="flex-start">
                <Text style={[styles.actionBullet, { color: colors.brand.primary }]}>•</Text>
                <Text style={[styles.actionText, { color: colors.text.primary }]}>{action}</Text>
              </HStack>
            ))}
          </VStack>
        </VStack>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    borderBottomWidth: 1,
    paddingBottom: Spacing.md,
    marginBottom: Spacing.md,
  },
  plateNumber: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 1,
  },
  vehicleModel: {
    fontSize: 14,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.lg,
  },
  content: {
    gap: Spacing.md,
  },
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 15,
    fontWeight: '500',
    marginTop: 2,
  },
  actionsContainer: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  actionsHeader: {
    marginBottom: Spacing.sm,
  },
  actionsTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionsList: {
    paddingLeft: Spacing.xs,
  },
  actionBullet: {
    fontSize: 14,
    marginTop: 2,
  },
  actionText: {
    fontSize: 14,
    flex: 1,
  },
});
