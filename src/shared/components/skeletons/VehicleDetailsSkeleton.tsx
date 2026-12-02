import { theme } from '@/shared/config/theme';
import React, { useEffect, useRef } from 'react';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';

/**
 * VehicleDetailsSkeleton - Loading placeholder for vehicle details screen
 * with shimmer animation effect
 */
export function VehicleDetailsSkeleton() {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Create shimmer animation
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [shimmerAnim]);

  const shimmerOpacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  const ShimmerView = ({ style }: { style?: any }) => (
    <View style={[styles.skeleton, style]}>
      <Animated.View
        style={[
          styles.shimmer,
          {
            opacity: shimmerOpacity,
          },
        ]}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Vehicle Header Skeleton */}
      <View style={styles.header}>
        <ShimmerView style={styles.plateNumber} />
        <ShimmerView style={styles.vehicleType} />
      </View>

      {/* Vehicle Image Skeleton */}
      <ShimmerView style={styles.vehicleImage} />

      {/* Info Cards Section */}
      <View style={styles.infoSection}>
        {/* Owner Info */}
        <View style={styles.infoCard}>
          <ShimmerView style={styles.infoLabel} />
          <ShimmerView style={styles.infoValue} />
        </View>

        {/* Registration Info */}
        <View style={styles.infoCard}>
          <ShimmerView style={styles.infoLabel} />
          <ShimmerView style={styles.infoValue} />
        </View>

        {/* Insurance Info */}
        <View style={styles.infoCard}>
          <ShimmerView style={styles.infoLabel} />
          <ShimmerView style={styles.infoValue} />
        </View>

        {/* Fitness Info */}
        <View style={styles.infoCard}>
          <ShimmerView style={styles.infoLabel} />
          <ShimmerView style={styles.infoValue} />
        </View>
      </View>

      {/* Additional Details Section */}
      <View style={styles.detailsSection}>
        <ShimmerView style={styles.sectionTitle} />
        
        {[1, 2, 3, 4].map((item) => (
          <View key={item} style={styles.detailRow}>
            <ShimmerView style={styles.detailLabel} />
            <ShimmerView style={styles.detailValue} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.light,
  },
  content: {
    padding: theme.spacing.md,
  },
  skeleton: {
    backgroundColor: theme.colors.gray[200],
    borderRadius: theme.spacing.sm,
    overflow: 'hidden',
  },
  shimmer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.white,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  plateNumber: {
    height: 40,
    width: 200,
    marginBottom: theme.spacing.sm,
  },
  vehicleType: {
    height: 20,
    width: 120,
  },
  vehicleImage: {
    height: 200,
    width: '100%',
    marginBottom: theme.spacing.lg,
    borderRadius: theme.spacing.md,
  },
  infoSection: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  infoCard: {
    padding: theme.spacing.md,
    backgroundColor: theme.colors.white,
    borderRadius: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  infoLabel: {
    height: 16,
    width: 100,
  },
  infoValue: {
    height: 24,
    width: '70%',
  },
  detailsSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    height: 24,
    width: 150,
    marginBottom: theme.spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  detailLabel: {
    height: 18,
    width: 120,
  },
  detailValue: {
    height: 18,
    width: 100,
  },
});
