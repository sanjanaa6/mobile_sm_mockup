/**
 * SearchSkeleton Component
 * Shimmer loading effect for search suggestions
 */

import { BorderRadius, Spacing } from '@/theme';
import { useAppTheme } from '@/styles';
import { Box, HStack, VStack } from '@gluestack-ui/themed';
import React from 'react';
import { Animated, StyleSheet, View } from 'react-native';


export function SearchSkeleton() {
  const { colors } = useAppTheme();
  const shimmerAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    shimmer.start();

    return () => {
      shimmer.stop();
    };
  }, [shimmerAnim]);

  const shimmerTranslate = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  const SkeletonRow = () => (
    <HStack space="md" alignItems="center" style={[styles.row, { borderBottomColor: colors.border.default }]}>
      {/* Icon placeholder */}
      <Box style={[styles.iconPlaceholder, { backgroundColor: colors.border.light }]}>
        <View style={styles.shimmerContainer}>
          <Animated.View
            style={[
              styles.shimmer,
              { transform: [{ translateX: shimmerTranslate }] },
            ]}
          />
        </View>
      </Box>

      {/* Text placeholders */}
      <VStack space="xs" flex={1}>
        <Box style={[styles.titlePlaceholder, { backgroundColor: colors.border.light }]}>
          <View style={styles.shimmerContainer}>
            <Animated.View
              style={[
                styles.shimmer,
                { transform: [{ translateX: shimmerTranslate }] },
              ]}
            />
          </View>
        </Box>
        <Box style={[styles.subtitlePlaceholder, { backgroundColor: colors.border.light }]}>
          <View style={styles.shimmerContainer}>
            <Animated.View
              style={[
                styles.shimmer,
                { transform: [{ translateX: shimmerTranslate }] },
              ]}
            />
          </View>
        </Box>
      </VStack>
    </HStack>
  );

  return (
    <VStack space="xs" style={styles.container}>
      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
    </VStack>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
  },
  row: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  shimmerContainer: {
    overflow: 'hidden',
    borderRadius: BorderRadius.md,
    flex: 1,
  },
  shimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  iconPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
  },
  titlePlaceholder: {
    height: 16,
    width: '60%',
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
  subtitlePlaceholder: {
    height: 12,
    width: '40%',
    borderRadius: BorderRadius.sm,
    overflow: 'hidden',
  },
});
