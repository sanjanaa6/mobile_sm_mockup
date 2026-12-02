import {
    AuthHeader,
    EmailLoginForm,
    // Phone sign-in is disabled: Firebase OTP bills per SMS (~INR 5-6 each in
    // India) and phone sign-in requires the Blaze plan, while this project is
    // on Spark. OTP will return via Kaleyra as a separate piece of work, so the
    // components and hooks are left in place rather than deleted:
    //   features/auth/components/PhoneLoginForm.tsx
    //   features/auth/components/AuthTabSelector.tsx
    //   features/auth/hooks/usePhoneLogin.ts
    //   services/auth.api.ts  (sendPhoneOTP / verifyPhoneOTP)
    // AuthTabSelector,
    // PhoneLoginForm,
} from '@/features/auth/components';
import { useAppTheme } from '@/styles';
import { Spacing } from '@/theme';
import { Box } from '@gluestack-ui/themed';
import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTabletContentStyle } from '@/hooks/useResponsive';

// type LoginTab = 'email' | 'phone';

export function LoginScreen() {
  const tabletContentStyle = useTabletContentStyle();
  const { colors } = useAppTheme();
  // const [activeTab, setActiveTab] = useState<LoginTab>('email');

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

            {/* Tab selector hidden while email is the only sign-in method.
                Restore it, and the ternary below, when OTP returns. */}
            {/* <AuthTabSelector activeTab={activeTab} onTabChange={setActiveTab} /> */}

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
