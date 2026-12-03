import { AuthHeader } from '@/features/auth/AuthHeader';
import { EmailLoginForm } from '@/features/auth/EmailLoginForm';
import { useTabletContentStyle } from '@/hooks/useResponsive';
import { Spacing } from '@/shared/config/theme';
import { useAppTheme } from '@/styles';
import { Box } from '@gluestack-ui/themed';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function LoginScreen() {
  const tabletContentStyle = useTabletContentStyle();
  const { colors } = useAppTheme();

  return (
    <Box flex={1} style={{ backgroundColor: colors.background.primary }}>
      <SafeAreaView style={styles.safeArea as ViewStyle} edges={['top']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={[styles.scrollContent, tabletContentStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <AuthHeader />

            <Box px={Spacing.lg}>
              <EmailLoginForm />
            </Box>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Box>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing['2xl'],
  },
});
