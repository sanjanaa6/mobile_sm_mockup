import { theme } from '@/shared/config/theme';
import { useAppTheme } from '@/styles';
import { RecentSearch } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import { Box, HStack, Heading, Pressable, Text, VStack } from '@gluestack-ui/themed';
import React from 'react';
import { StyleSheet } from 'react-native';


interface RecentActivityListProps {
  recentSearches: RecentSearch[];
  onSearchPress: (plateNumber: string) => void;
}

export function RecentActivityList({
  recentSearches,
  onSearchPress,
}: RecentActivityListProps) {
  const { colors } = useAppTheme();
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  if (recentSearches.length === 0) {
    return null;
  }

  return (
    <VStack space="md" style={styles.recentSection}>
      <Heading size="sm" style={[styles.sectionTitle, { color: colors.text.primary }]}>
        Recent Activity
      </Heading>

      <VStack space="sm">
        {recentSearches.map((search, index) => (
          <Pressable
            key={`${search.plateNumber}-${index}`}
            onPress={() => onSearchPress(search.plateNumber)}
            style={[styles.recentItem, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}
          >
            <HStack justifyContent="space-between" alignItems="center">
              <HStack space="md" alignItems="center">
                <Box style={[styles.recentIconContainer, { backgroundColor: colors.background.tertiary }]}>
                  <Ionicons name="time" size={18} color={colors.brand.primary} />
                </Box>
                <VStack>
                  <Text style={[styles.recentPlateNumber, { color: colors.text.primary }]}>
                    {search.plateNumber}
                  </Text>
                  <Text style={[styles.recentDate, { color: colors.text.tertiary }]}>
                    {formatDate(search.searchedAt)}
                  </Text>
                </VStack>
              </HStack>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.text.secondary}
              />
            </HStack>
          </Pressable>
        ))}
      </VStack>
    </VStack>
  );
}

const styles = StyleSheet.create({
  recentSection: {
    marginTop: theme.spacing.md,
  },
  sectionTitle: {

    marginBottom: theme.spacing.sm,
  },
  recentItem: {

    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  recentIconContainer: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.md,

    alignItems: 'center',
    justifyContent: 'center',
  },
  recentPlateNumber: {
    fontSize: 15,
    fontWeight: '600',

  },
  recentDate: {
    fontSize: 12,

    marginTop: 2,
  },
});
