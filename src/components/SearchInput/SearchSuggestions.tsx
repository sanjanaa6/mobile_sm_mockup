/**
 * SearchSuggestions Component
 * Dropdown list below search input with vehicle suggestions and Load More
 */

import { SearchSkeleton } from '@/components/Skeleton/SearchSkeleton';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { VehicleSearchResponse, VehicleSuggestion } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import { Box, Button, ButtonText, Pressable, Text, VStack } from '@gluestack-ui/themed';
import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet } from 'react-native';

export interface SearchSuggestionsProps {
  response: VehicleSearchResponse | null;
  isVisible: boolean;
  isLoading: boolean;
  isLoadingMore: boolean;
  onSelect: (suggestion: VehicleSuggestion) => void;
  onLoadMore: () => void;
  /** The currently selected registration number — shows a tick on that row */
  selectedValue?: string;
}


export function SearchSuggestions({
  response,
  isVisible,
  isLoading,
  isLoadingMore,
  onSelect,
  onLoadMore,
  selectedValue,
}: SearchSuggestionsProps) {
  const { colors } = useAppTheme();
  if (!isVisible) {
    return null;
  }

  const suggestions = response?.data || [];
  const hasMore = response?.meta?.hasMore || false;

  // Format display text: "KA01A7071 - ESCORT M.G.V.J.C.B." or just "KA01A7071" if model is null
  const formatDisplayText = (suggestion: VehicleSuggestion): string => {
    if (suggestion.model) {
      return `${suggestion.registration_number} - ${suggestion.model}`;
    }
    return suggestion.registration_number;
  };

  // Show skeleton while loading initial results
  if (isLoading && suggestions.length === 0) {
    return (
      <Box style={[styles.container, { backgroundColor: colors.background.primary, borderColor: colors.border.default }]}>
        <SearchSkeleton />
      </Box>
    );
  }

  // Show empty state
  if (suggestions.length === 0) {
    return (
      <Box style={[styles.container, { backgroundColor: colors.background.primary, borderColor: colors.border.default }]}>
        <Box style={styles.emptyState}>
          <Ionicons name="search" size={24} color={colors.text.tertiary} />
          <Text style={[styles.emptyText, { color: colors.text.tertiary }]}>No vehicles found</Text>
        </Box>
      </Box>
    );
  }

  // Show results
  return (
    <Box style={[styles.container, { backgroundColor: colors.background.primary, borderColor: colors.border.default }]}>
      <ScrollView
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        nestedScrollEnabled
      >
        <VStack space="xs">
          {suggestions.map((suggestion, index) => (
            <Pressable
              key={`${suggestion.registration_number}-${index}`}
              onPress={() => onSelect(suggestion)}
              style={styles.suggestionItem}
            >
              <Box style={[styles.iconContainer, { backgroundColor: colors.background.tertiary }]}>
                {selectedValue === suggestion.registration_number ? (
                  <Ionicons name="checkmark-circle" size={20} color="#059669" />
                ) : (
                  <Ionicons name="car" size={20} color={colors.brand.primary} />
                )}
              </Box>
              <Box flex={1}>
                <Text
                  style={[
                    styles.displayText,
                    { color: colors.text.primary },
                    selectedValue === suggestion.registration_number && [styles.selectedText, { color: colors.semantic.success }],
                  ]}
                  numberOfLines={1}
                >
                  {formatDisplayText(suggestion)}
                </Text>
              </Box>
            </Pressable>
          ))}
          
          {/* Load More Button */}
          {hasMore && (
            <Button
              onPress={onLoadMore}
              isDisabled={isLoadingMore}
              variant="outline"
              size="sm"
              style={styles.loadMoreButton}
            >
              {isLoadingMore ? (
                <ActivityIndicator size="small" color={colors.brand.primary} />
              ) : (
                <ButtonText>Load More</ButtonText>
              )}
            </Button>
          )}
        </VStack>
      </ScrollView>
    </Box>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 0,
    right: 0,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    maxHeight: 280,
    zIndex: 1000,
  },
  scrollView: {
    maxHeight: 280,
  },
  emptyState: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    marginTop: Spacing.sm,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  displayText: {
    fontSize: 15,
    fontWeight: '500',
  },
  selectedText: {
    fontWeight: '700',
  },
  loadMoreButton: {
    margin: Spacing.md,
    marginTop: Spacing.sm,
  },
});
