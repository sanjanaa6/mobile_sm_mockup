import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, type DemoAccount } from '@/data/demoAccounts';
import { theme } from '@/shared/config/theme';
import { useAppTheme } from '@/styles';
import { Ionicons } from '@expo/vector-icons';
import { Card, VStack } from '@gluestack-ui/themed';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useEmailLogin } from './useEmailLogin';

const PRIMARY_QUICK_ROLES = [
  'SuperAdmin',
  'Branch Admin',
  'Single Branch Admin',
  'Insurance Module Manager',
  'Dent Module Manager',
  'Accounts Executive',
  'Team Lead',
  'Service Advisor',
  'Insurance Primary PIC',
  'Insurance Secondary PIC',
];

const ROLE_GROUPS: DemoAccount['roleGroup'][] = [
  'Leadership & Admin',
  'Field & Sales',
  'Module Managers',
  'Module PICs',
];

export function EmailLoginForm() {
  const { colors } = useAppTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [allRolesOpen, setAllRolesOpen] = useState(false);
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

  const quickAccounts = useMemo(
    () =>
      PRIMARY_QUICK_ROLES.map((roleName) =>
        DEMO_ACCOUNTS.find((a) => a.roleName === roleName),
      ).filter((a): a is DemoAccount => Boolean(a)),
    [],
  );

  const fillCredentials = (acc: DemoAccount) => {
    setEmail(acc.email);
    setPassword(acc.password);
    clearError('email');
    clearError('password');
    clearError('form');
    setAllRolesOpen(false);
  };

  return (
    <>
      <Card
        p={theme.spacing.xl}
        borderRadius={theme.borderRadius.xl}
        borderWidth={1}
        borderColor={colors.border.default}
        bg={colors.background.card}
        style={styles.cardShadow}
      >
        <VStack space="lg">
          {errors.form && (
            <View style={styles.formErrorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.semantic.error} />
              <Text style={[styles.formErrorText, { color: colors.semantic.error }]}>
                {errors.form}
              </Text>
            </View>
          )}

          <VStack space="xs">
            <Text style={[styles.label, { color: colors.text.primary }]}>Email</Text>
            <Input
              placeholder="Enter your email"
              placeholderTextColor={colors.text.tertiary}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError('email');
                clearError('form');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              isInvalid={!!errors.email}
              isDisabled={isLoading}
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
                clearError('form');
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              isInvalid={!!errors.password}
              isDisabled={isLoading}
              style={{ color: colors.text.primary }}
              rightIcon={
                <Pressable onPress={() => setShowPassword((prev) => !prev)} hitSlop={8}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.text.tertiary}
                  />
                </Pressable>
              }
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
        </VStack>
      </Card>

      {/* Hardcoded Role Credentials Switcher */}
      <View style={[styles.demoBox, { borderColor: colors.border.light, backgroundColor: colors.background.secondary }]}>
        <View style={styles.demoHeader}>
          <View>
            <Text style={[styles.demoTitle, { color: colors.text.primary }]}>
              Demo Role Accounts
            </Text>
            <Text style={[styles.demoSub, { color: colors.text.tertiary }]}>
              Tap any role to fill email &amp; password ({DEMO_PASSWORD})
            </Text>
          </View>
          <Pressable
            onPress={() => setAllRolesOpen(true)}
            style={[styles.allRolesBtn, { borderColor: colors.border.medium, backgroundColor: colors.background.card }]}
          >
            <Text style={[styles.allRolesText, { color: colors.text.primary }]}>
              All {DEMO_ACCOUNTS.length} Roles
            </Text>
          </Pressable>
        </View>

        <View style={styles.chipWrap}>
          {quickAccounts.map((acc) => {
            const active = email.trim().toLowerCase() === acc.email.toLowerCase();
            return (
              <Pressable
                key={acc.email}
                onPress={() => fillCredentials(acc)}
                style={[
                  styles.roleChip,
                  {
                    backgroundColor: active ? '#E3F2FD' : colors.background.card,
                    borderColor: active ? '#2196F3' : colors.border.default,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.roleChipText,
                    { color: active ? '#1565C0' : colors.text.primary },
                  ]}
                >
                  {acc.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Modal with every role available in ServiceMetrik frontend */}
      <Modal
        visible={allRolesOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAllRolesOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <View style={[styles.modalHeader, { borderBottomColor: colors.border.light }]}>
              <View>
                <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
                  All Frontend Roles ({DEMO_ACCOUNTS.length})
                </Text>
                <Text style={[styles.demoSub, { color: colors.text.tertiary }]}>
                  Password for all demo accounts: {DEMO_PASSWORD}
                </Text>
              </View>
              <Pressable onPress={() => setAllRolesOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={22} color={colors.text.secondary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {ROLE_GROUPS.map((group) => {
                const items = DEMO_ACCOUNTS.filter((a) => a.roleGroup === group);
                return (
                  <View key={group} style={styles.groupBlock}>
                    <Text style={[styles.groupTitle, { color: colors.text.secondary }]}>
                      {group.toUpperCase()}
                    </Text>
                    {items.map((acc) => {
                      const active = email.trim().toLowerCase() === acc.email.toLowerCase();
                      return (
                        <Pressable
                          key={acc.email}
                          onPress={() => fillCredentials(acc)}
                          style={[
                            styles.accountRow,
                            {
                              borderColor: active ? '#2196F3' : colors.border.light,
                              backgroundColor: active ? '#EFF6FF' : colors.background.secondary,
                            },
                          ]}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={[styles.accRole, { color: colors.text.primary }]}>
                              {acc.roleName}
                            </Text>
                            <Text style={[styles.accEmail, { color: colors.text.secondary }]}>
                              {acc.name} · {acc.email}
                            </Text>
                            <Text style={[styles.accMeta, { color: colors.text.tertiary }]}>
                              {acc.branchScope}
                              {acc.submoduleName ? ` · ${acc.submoduleName}` : ''}
                            </Text>
                          </View>
                          <Ionicons
                            name={active ? 'checkmark-circle' : 'arrow-forward-circle-outline'}
                            size={20}
                            color={active ? '#2196F3' : colors.text.tertiary}
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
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
  formErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  formErrorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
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
  demoBox: {
    marginTop: 16,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 10,
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  demoSub: {
    fontSize: 11,
    marginTop: 1,
  },
  allRolesBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  allRolesText: {
    fontSize: 11,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  roleChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '82%',
    paddingBottom: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  modalScroll: {
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  groupBlock: {
    marginBottom: 14,
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
  },
  accRole: {
    fontSize: 13,
    fontWeight: '700',
  },
  accEmail: {
    fontSize: 12,
    marginTop: 1,
  },
  accMeta: {
    fontSize: 11,
    marginTop: 2,
  },
});
