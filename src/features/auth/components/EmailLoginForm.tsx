import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { MOBILE_ROLE_ACCOUNTS } from '@/data/mobileMockStore';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { theme } from '@/shared/config/theme';
import type { MobileRoleKey } from '@/types/user';
import { Card, VStack } from '@gluestack-ui/themed';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useEmailLogin } from '../hooks/useEmailLogin';

export function EmailLoginForm() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { loginWithRole } = useAuth();
  const {
    email,
    password,
    errors,
    isLoading,
    setEmail,
    setPassword,
    clearError,
    handleLogin,
  } = useEmailLogin();

  useEffect(() => {
    if (!email) setEmail('sanjana@gmail.com');
    if (!password) setPassword('sanjana_singh@6');
  }, [email, password, setEmail, setPassword]);

  const handleQuickRoleSignIn = async (role: MobileRoleKey) => {
    await loginWithRole(role);
    if (role === 'Secondary PIC' || role === 'Branch PIC' || role === 'Team Lead') {
      router.replace('/(tabs)/role-workspace' as any);
    } else {
      router.replace('/(tabs)/dashboard');
    }
  };

  return (
    <Card
      p={theme.spacing.xl}
      borderRadius={theme.borderRadius.xl}
      borderWidth={1}
      borderColor={colors.border.default}
      bg={colors.background.card}
      style={styles.cardShadow}
    >
      <VStack space="lg">
        <VStack space="xs">
          <Text style={[styles.label, { color: colors.text.primary }]}>Email</Text>
          <Input
            placeholder="Enter your email"
            placeholderTextColor={colors.text.tertiary}
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              clearError('email');
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            isInvalid={!!errors.email}
            style={{ color: colors.text.primary }}
          />
          {errors.email && (
            <Text style={[styles.errorText, { color: colors.semantic.error }]}>
              {errors.email}
            </Text>
          )}
        </VStack>

        <VStack space="xs">
          <Text style={[styles.label, { color: colors.text.primary }]}>Password</Text>
          <Input
            placeholder="Enter your password"
            placeholderTextColor={colors.text.tertiary}
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              clearError('password');
            }}
            secureTextEntry
            autoCapitalize="none"
            isInvalid={!!errors.password}
            style={{ color: colors.text.primary }}
          />
          {errors.password && (
            <Text style={[styles.errorText, { color: colors.semantic.error }]}>
              {errors.password}
            </Text>
          )}
        </VStack>

        <Button
          onPress={handleLogin}
          isLoading={isLoading}
          isDisabled={isLoading}
          size="lg"
          style={styles.primaryButton}
        >
          Sign in
        </Button>

        <View style={[styles.quickSection, { borderTopColor: colors.border.light }]}>
          <Text style={[styles.quickTitle, { color: colors.text.secondary }]}>
            Quick Sign In by Role (Mockup)
          </Text>
          <View style={styles.quickGrid}>
            {MOBILE_ROLE_ACCOUNTS.map((acc) => (
              <Pressable
                key={acc.role}
                onPress={() => void handleQuickRoleSignIn(acc.role)}
                style={[
                  styles.quickChip,
                  {
                    backgroundColor: colors.background.tertiary,
                    borderColor: colors.border.light,
                  },
                ]}
              >
                <Text style={[styles.quickRole, { color: colors.brand.primary }]}>
                  {acc.role}
                </Text>
                <Text style={[styles.quickEmail, { color: colors.text.secondary }]}>
                  {acc.displayName}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </VStack>
    </Card>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    marginBottom: theme.spacing.xs,
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    marginTop: theme.spacing.xs,
    fontSize: 12,
  },
  primaryButton: {
    marginTop: theme.spacing.sm,
  },
  quickSection: {
    borderTopWidth: 1,
    paddingTop: Spacing.md,
    marginTop: Spacing.xs,
  },
  quickTitle: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickChip: {
    width: '48%',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  quickRole: {
    fontSize: 12,
    fontWeight: '700',
  },
  quickEmail: {
    fontSize: 11,
    marginTop: 2,
  },
});
