import { theme } from '@/shared/config/theme';
import { useAppTheme } from '@/styles';
import { Heading, Text, VStack } from '@gluestack-ui/themed';
import React from 'react';
import { Image, StyleSheet } from 'react-native';

export function AuthHeader() {
  const { colors } = useAppTheme();
  return (
    <VStack
      space="xs"
      alignItems="center"
      pt={theme.spacing.xl}
      pb={theme.spacing.md}
      px={theme.spacing.lg}
    >
      <Image
        source={require('../../../../assets/images/icon.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Heading size="2xl" color={colors.text.primary}>
        Welcome back
      </Heading>
      <Text style={styles.subtitle} color={colors.text.secondary}>
        Sign in to continue to ServiceMetrik
      </Text>
    </VStack>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 80,
    height: 80,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
});
