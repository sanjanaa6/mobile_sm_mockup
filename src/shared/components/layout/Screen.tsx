import React from 'react';
import { Box, ScrollView } from '@gluestack-ui/themed';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '@shared/config/theme';

export interface ScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  bg?: string;
  padding?: keyof typeof theme.spacing;
  safeArea?: boolean;
}

/**
 * Standardized Screen wrapper component
 * 
 * @example
 * <Screen scrollable padding="md">
 *   <Text>Screen Content</Text>
 * </Screen>
 */
export const Screen: React.FC<ScreenProps> = ({
  children,
  scrollable = true,
  bg = '$white',
  padding = 'md',
  safeArea = true,
}) => {
  const content = (
    <Box flex={1} bg={bg} p={padding === 'md' ? '$4' : padding === 'lg' ? '$6' : '$2'}>
      {children}
    </Box>
  );

  const wrappedContent = scrollable ? (
    <ScrollView showsVerticalScrollIndicator={false}>
      {content}
    </ScrollView>
  ) : (
    content
  );

  if (safeArea) {
    return <SafeAreaView style={{ flex: 1 }}>{wrappedContent}</SafeAreaView>;
  }

  return wrappedContent;
};
