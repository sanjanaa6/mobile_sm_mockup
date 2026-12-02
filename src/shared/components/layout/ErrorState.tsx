import React from 'react';
import { VStack, Text } from '@gluestack-ui/themed';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../ui/Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  icon?: React.ReactElement;
  onRetry?: () => void;
  retryText?: string;
}

/**
 * Error state component for error scenarios
 * 
 * @example
 * <ErrorState 
 *   title="Failed to load" 
 *   message="Something went wrong"
 *   onRetry={refetch}
 * />
 */
export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'An error occurred while loading data',
  icon,
  onRetry,
  retryText = 'Try Again',
}) => {
  return (
    <VStack
      flex={1}
      justifyContent="center"
      alignItems="center"
      p="$8"
      space="md"
    >
      {icon || <Ionicons name="alert-circle-outline" size={80} color="#F44336" />}
      
      <VStack space="xs" alignItems="center">
        <Text fontSize="$lg" fontWeight="$semibold" color="$gray700">
          {title}
        </Text>
        <Text fontSize="$sm" color="$gray500" textAlign="center">
          {message}
        </Text>
      </VStack>
      
      {onRetry && (
        <VStack mt="$4">
          <Button title={retryText} onPress={onRetry} colorScheme="error" />
        </VStack>
      )}
    </VStack>
  );
};
