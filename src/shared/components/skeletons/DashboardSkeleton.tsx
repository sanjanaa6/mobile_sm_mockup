import { theme } from '@/shared/config/theme';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

/**
 * DashboardSkeleton - Loading placeholder for dashboard screen
 * with shimmer animation effect
 */
export function DashboardSkeleton() {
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
    <View style={styles.container}>
      {/* Search Bar Skeleton */}
      <View style={styles.searchSection}>
        <ShimmerView style={styles.searchBar} />
      </View>

      {/* Stats Cards Skeleton */}
      <View style={styles.statsSection}>
        <ShimmerView style={styles.statCard} />
        <ShimmerView style={styles.statCard} />
        <ShimmerView style={styles.statCard} />
      </View>

      {/* Recent Activity Section Skeleton */}
      <View style={styles.recentSection}>
        <ShimmerView style={styles.sectionTitle} />
        
        {/* Activity Items */}
        {[1, 2, 3, 4].map((item) => (
          <View key={item} style={styles.activityItem}>
            <ShimmerView style={styles.activityIcon} />
            <View style={styles.activityContent}>
              <ShimmerView style={styles.activityTitle} />
              <ShimmerView style={styles.activitySubtitle} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.light,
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
  searchSection: {
    marginBottom: theme.spacing.lg,
  },
  searchBar: {
    height: 56,
    borderRadius: theme.spacing.md,
  },
  statsSection: {
    marginBottom: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  statCard: {
    height: 100,
    borderRadius: theme.spacing.md,
  },
  recentSection: {
    flex: 1,
  },
  sectionTitle: {
    height: 24,
    width: 150,
    marginBottom: theme.spacing.md,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: theme.spacing.md,
  },
  activityContent: {
    flex: 1,
    gap: theme.spacing.xs,
  },
  activityTitle: {
    height: 20,
    width: '80%',
  },
  activitySubtitle: {
    height: 16,
    width: '50%',
  },
});
