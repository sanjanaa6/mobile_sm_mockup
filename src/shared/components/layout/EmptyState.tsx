import React from 'react';
import { VStack, Text } from '@gluestack-ui/themed';
import { Ionicons } from '@expo/vector-icons';

export interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactElement;
  action?: React.ReactNode;
}

/**
 * Empty state component for no data scenarios
 * 
 * @example
 * <EmptyState 
 *   title="No vehicles found" 
 *   message="Try searching with a different registration number"
 * />
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'No data found',
  message = 'There is nothing to display here',
  icon,
  action,
}) => {
  return (
    <VStack
      flex={1}
      justifyContent="center"
      alignItems="center"
      p="$8"
      space="md"
    >
      {icon || <Ionicons name="folder-open-outline" size={80} color="#BDBDBD" />}
      
      <VStack space="xs" alignItems="center">
        <Text fontSize="$lg" fontWeight="$semibold" color="$gray700">
          {title}
        </Text>
        <Text fontSize="$sm" color="$gray500" textAlign="center">
          {message}
        </Text>
      </VStack>
      
      {action && <VStack mt="$4">{action}</VStack>}
    </VStack>
  );
};
