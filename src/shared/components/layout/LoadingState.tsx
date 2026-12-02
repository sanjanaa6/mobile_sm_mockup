import React from 'react';
import { VStack, Text } from '@gluestack-ui/themed';
import { Spinner } from '../ui/Spinner';

export interface LoadingStateProps {
  message?: string;
  size?: 'small' | 'large';
}

/**
 * Loading state component for loading scenarios
 * 
 * @example
 * <LoadingState message="Loading vehicles..." />
 */
export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  size = 'large',
}) => {
  return (
    <VStack
      flex={1}
      justifyContent="center"
      alignItems="center"
      p="$8"
      space="md"
    >
      <Spinner size={size} />
      {message && (
        <Text fontSize="$sm" color="$gray500">
          {message}
        </Text>
      )}
    </VStack>
  );
};
