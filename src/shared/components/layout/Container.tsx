import React from 'react';
import { Box } from '@gluestack-ui/themed';
import { theme } from '@shared/config/theme';

export interface ContainerProps {
  children: React.ReactNode;
  padding?: keyof typeof theme.spacing;
  maxWidth?: number;
  centered?: boolean;
}

/**
 * Container component for content with consistent padding
 * 
 * @example
 * <Container padding="lg" centered>
 *   <Text>Content</Text>
 * </Container>
 */
export const Container: React.FC<ContainerProps> = ({
  children,
  padding = 'md',
  maxWidth,
  centered = false,
}) => {
  return (
    <Box
      p={padding === 'md' ? '$4' : padding === 'lg' ? '$6' : '$2'}
      maxWidth={maxWidth}
      w="$full"
      alignSelf={centered ? 'center' : undefined}
    >
      {children}
    </Box>
  );
};
