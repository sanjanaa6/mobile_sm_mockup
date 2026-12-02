import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { ThemedText } from '@/components/Layout/ThemedText';
import { ThemedView } from '@/components/Layout/ThemedView';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { Spacing } from '@/theme';
import { validateSignupForm } from '@/utils/validators';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useTabletContentStyle } from '@/hooks/useResponsive';

export function SignupScreen() {
  const tabletContentStyle = useTabletContentStyle();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    displayName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { register } = useAuth();
  const router = useRouter();
  const { colors } = useAppTheme();

  const handleSignup = async () => {
    // Validate form
    const validation = validateSignupForm(email, password, confirmPassword, displayName);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    
    setErrors({});
    setIsLoading(true);
    
    try {
      await register(email, password, displayName);
      // Navigation handled by auth listener in root layout
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginNavigation = () => {
    router.back();
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, tabletContentStyle]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <ThemedText type="title" style={styles.title}>
              Create Account
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              Join ServiceMetrik today
            </ThemedText>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Full Name</ThemedText>
              <Input
                placeholder="Enter your name"
                value={displayName}
                onChangeText={(text) => {
                  setDisplayName(text);
                  setErrors((prev) => ({ ...prev, displayName: undefined }));
                }}
                autoCapitalize="words"
                isInvalid={!!errors.displayName}
              />
              {errors.displayName && (
                <ThemedText style={[styles.errorText, { color: colors.semantic.error }]}>
                  {errors.displayName}
                </ThemedText>
              )}
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Email</ThemedText>
              <Input
                placeholder="Enter your email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                isInvalid={!!errors.email}
              />
              {errors.email && (
                <ThemedText style={[styles.errorText, { color: colors.semantic.error }]}>
                  {errors.email}
                </ThemedText>
              )}
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Password</ThemedText>
              <Input
                placeholder="Enter your password"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setErrors((prev) => ({ ...prev, password: undefined }));
                }}
                secureTextEntry
                autoCapitalize="none"
                isInvalid={!!errors.password}
              />
              {errors.password && (
                <ThemedText style={[styles.errorText, { color: colors.semantic.error }]}>
                  {errors.password}
                </ThemedText>
              )}
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Confirm Password</ThemedText>
              <Input
                placeholder="Confirm your password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                }}
                secureTextEntry
                autoCapitalize="none"
                isInvalid={!!errors.confirmPassword}
              />
              {errors.confirmPassword && (
                <ThemedText style={[styles.errorText, { color: colors.semantic.error }]}>
                  {errors.confirmPassword}
                </ThemedText>
              )}
            </View>

            <Button
              onPress={handleSignup}
              isLoading={isLoading}
              isDisabled={isLoading}
              size="lg"
              style={styles.signupButton}
            >
              Sign Up
            </Button>

            <View style={styles.loginContainer}>
              <ThemedText>Already have an account? </ThemedText>
              <Button
                variant="link"
                onPress={handleLoginNavigation}
                isDisabled={isLoading}
              >
                Sign In
              </Button>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
  title: {
    marginBottom: Spacing.sm,
  },
  subtitle: {
    opacity: 0.7,
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  label: {
    marginBottom: Spacing.xs,
    fontWeight: '500',
  },
  errorText: {
    marginTop: Spacing.xs,
    fontSize: 12,
  },
  signupButton: {
    marginTop: Spacing.md,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
});
