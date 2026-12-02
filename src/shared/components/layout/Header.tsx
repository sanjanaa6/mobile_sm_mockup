import React from 'react';
import { HStack, Heading, Pressable } from '@gluestack-ui/themed';
import { Ionicons } from '@expo/vector-icons';

export interface HeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  leftAction?: React.ReactNode;
}

/**
 * Standardized Header component
 * 
 * @example
 * <Header 
 *   title="Vehicle Details" 
 *   onBack={() => router.back()}
 *   rightAction={<Icon />}
 * />
 */
export const Header: React.FC<HeaderProps> = ({
  title,
  onBack,
  rightAction,
  leftAction,
}) => {
  return (
    <HStack
      p="$4"
      alignItems="center"
      justifyContent="space-between"
      bg="$white"
      borderBottomWidth={1}
      borderBottomColor="$gray200"
    >
      <HStack alignItems="center" flex={1}>
        {leftAction ? (
          leftAction
        ) : onBack ? (
          <Pressable onPress={onBack} mr="$3">
            <Ionicons name="arrow-back" size={24} color="#616161" />
          </Pressable>
        ) : null}
        
        <Heading size="lg" flex={1}>
          {title}
        </Heading>
      </HStack>
      
      {rightAction && <HStack>{rightAction}</HStack>}
    </HStack>
  );
};
