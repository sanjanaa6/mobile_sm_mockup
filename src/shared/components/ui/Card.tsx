import React from 'react';
import { Box, Pressable } from '@gluestack-ui/themed';
import { theme } from '@shared/config/theme';

export interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: keyof typeof theme.spacing;
  onPress?: () => void;
  borderRadius?: keyof typeof theme.borderRadius;
}

/**
 * Standardized Card component using Gluestack UI
 * 
 * @example
 * <Card variant="elevated" padding="lg">
 *   <Text>Card Content</Text>
 * </Card>
 */
export const Card: React.FC<CardProps> = ({
  children,
  variant = 'elevated',
  padding = 'md',
  onPress,
  borderRadius = 'lg',
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'elevated':
        return {
          bg: '$white',
          ...theme.shadows.md,
        };
      case 'outlined':
        return {
          bg: '$white',
          borderWidth: 1,
          borderColor: '$gray200',
        };
      case 'filled':
        return {
          bg: '$gray50',
        };
    }
  };

  const content = (
    <Box
      borderRadius={borderRadius === 'lg' ? '$lg' : borderRadius === 'md' ? '$md' : '$sm'}
      p={padding === 'md' ? '$4' : padding === 'lg' ? '$6' : '$2'}
      {...getVariantStyles()}
    >
      {children}
    </Box>
  );

  if (onPress) {
    return <Pressable onPress={onPress}>{content}</Pressable>;
  }

  return content;
};
