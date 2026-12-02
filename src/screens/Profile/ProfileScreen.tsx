import { useUIStore } from '@/app/store';
import { Button } from '@/components/Button';
import { MOBILE_ROLE_ACCOUNTS } from '@/data/mobileMockStore';
import { useTabletContentStyle } from '@/hooks/useResponsive';
import { useAuth } from '@/hooks/useAuth';
import { getProfile } from '@/services/profileApi';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import type { Profile } from '@/types/profile';
import type { MobileRoleKey } from '@/types/user';
import { Ionicons } from '@expo/vector-icons';
import { Box, Heading, HStack, Text, VStack } from '@gluestack-ui/themed';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function ProfileScreen() {
  const tabletContentStyle = useTabletContentStyle();
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { setTheme } = useUIStore();
  const { user, logout, switchRole } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    getProfile()
      .then((response) => {
        if (mounted && response.success) {
          setProfile(response.data);
        }
      })
      .catch((error) => {
        console.error('Error fetching profile:', error);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [user?.role, user?.userId]);

  const handleSelectRole = async (role: MobileRoleKey) => {
    await switchRole(role);
    if (role === 'Team Lead') {
      router.replace('/(tabs)/role-workspace' as any);
    } else {
      router.replace('/(tabs)/dashboard');
    }
  };

  const handleLogout = async () => {
    await logout();
  };

  const getInitials = (name: string) =>
    name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';

  const displayName = profile?.name || user?.displayName || '-';
  const displayRole = user?.roleTitle || (profile?.roles?.[0] ?? 'User');

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <SafeAreaView style={[styles.headerSafeArea, { backgroundColor: colors.header.background }]} edges={['top']}>
        <HStack style={[styles.header, { backgroundColor: colors.header.background, borderBottomWidth: 1, borderBottomColor: colors.border.light }]} justifyContent="space-between" alignItems="center">
          <Heading size="lg" color={colors.header.text}>Profile &amp; Roles</Heading>
        </HStack>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, tabletContentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar + Name Card */}
        <Box style={[styles.profileCard, { backgroundColor: colors.background.card }]}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: colors.brand.primary }]}>
              <Text style={[styles.avatarText, { color: colors.text.inverse }]}>
                {getInitials(displayName)}
              </Text>
            </View>
          </View>
          <Text style={[styles.profileName, { color: colors.text.primary }]}>
            {isLoading ? 'Loading...' : displayName}
          </Text>
          <View style={[styles.roleBadge, { backgroundColor: colors.brand.primary + '20' }]}>
            <Text style={[styles.roleBadgeText, { color: colors.brand.primary }]}>
              {displayRole}
            </Text>
          </View>
        </Box>

        {/* Interactive Multi-Role Switcher */}
        <Box style={[styles.infoCard, { backgroundColor: colors.background.card, marginBottom: Spacing.lg }]}>
          <Text style={[styles.switcherHeading, { color: colors.text.primary }]}>
            Switch Active Mobile Role
          </Text>
          <Text style={[styles.infoLabel, { color: colors.text.tertiary, marginBottom: Spacing.sm }]}>
            Preview navigation tabs and workflows for every ServiceMetrik mobile role
          </Text>
          <View style={styles.roleGrid}>
            {MOBILE_ROLE_ACCOUNTS.map((acc) => {
              const isCurrent = user?.role === acc.role;
              return (
                <Pressable
                  key={acc.role}
                  onPress={() => void handleSelectRole(acc.role)}
                  style={[
                    styles.roleOption,
                    {
                      borderColor: isCurrent ? colors.brand.primary : colors.border.light,
                      backgroundColor: isCurrent
                        ? colors.brand.primary + '14'
                        : colors.background.tertiary,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleOptionTitle,
                      { color: isCurrent ? colors.brand.primary : colors.text.primary },
                    ]}
                  >
                    {acc.role}
                  </Text>
                  <Text style={[styles.roleOptionSub, { color: colors.text.secondary }]}>
                    {acc.displayName}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Box>

        {/* Info Cards */}
        <VStack space="md" style={styles.infoSection}>
          <Box style={[styles.infoCard, { backgroundColor: colors.background.card }]}>
            <HStack space="md" alignItems="center">
              <View style={[styles.iconContainer, { backgroundColor: colors.background.tertiary }]}>
                <Ionicons name="mail-outline" size={20} color={colors.brand.primary} />
              </View>
              <VStack flex={1}>
                <Text style={[styles.infoLabel, { color: colors.text.tertiary }]}>Email</Text>
                <Text style={[styles.infoValue, { color: colors.text.primary }]}>{profile?.email || user?.email || '-'}</Text>
              </VStack>
            </HStack>
          </Box>

          <Box style={[styles.infoCard, { backgroundColor: colors.background.card }]}>
            <HStack space="md" alignItems="center">
              <View style={[styles.iconContainer, { backgroundColor: colors.background.tertiary }]}>
                <Ionicons name="location-outline" size={20} color={colors.brand.primary} />
              </View>
              <VStack flex={1}>
                <Text style={[styles.infoLabel, { color: colors.text.tertiary }]}>Branch Scope</Text>
                <Text style={[styles.infoValue, { color: colors.text.primary }]}>{user?.branchName || '-'}</Text>
              </VStack>
            </HStack>
          </Box>

          <Box style={[styles.infoCard, { backgroundColor: colors.background.card }]}>
            <HStack space="md" alignItems="center">
              <View style={[styles.iconContainer, { backgroundColor: colors.background.tertiary }]}>
                <Ionicons name="person-outline" size={20} color={colors.brand.primary} />
              </View>
              <VStack flex={1}>
                <Text style={[styles.infoLabel, { color: colors.text.tertiary }]}>Employee ID</Text>
                <Text style={[styles.infoValue, { color: colors.text.primary }]}>{profile?.emp_id || user?.empId || '-'}</Text>
              </VStack>
            </HStack>
          </Box>

          <Box style={[styles.infoCard, { backgroundColor: colors.background.card }]}>
            <HStack space="md" alignItems="center">
              <View style={[styles.iconContainer, { backgroundColor: colors.background.tertiary }]}>
                <Ionicons name="shield-outline" size={20} color={colors.brand.primary} />
              </View>
              <VStack flex={1}>
                <Text style={[styles.infoLabel, { color: colors.text.tertiary }]}>Role Title</Text>
                <Text style={[styles.infoValue, { color: colors.text.primary }]}>{displayRole}</Text>
              </VStack>
            </HStack>
          </Box>
        </VStack>

        {/* Theme Toggle */}
        <Box style={[styles.infoCard, styles.themeCard, { backgroundColor: colors.background.card }]}>
          <HStack space="md" alignItems="center" justifyContent="space-between">
            <HStack space="md" alignItems="center" flex={1}>
              <View style={[styles.iconContainer, { backgroundColor: colors.background.tertiary }]}>
                <Ionicons
                  name={isDark ? 'moon' : 'sunny'}
                  size={20}
                  color={colors.brand.primary}
                />
              </View>
              <VStack>
                <Text style={[styles.infoValue, { color: colors.text.primary }]}>Dark Mode</Text>
                <Text style={[styles.infoLabel, { color: colors.text.tertiary }]}>
                  {isDark ? 'On' : 'Off'}
                </Text>
              </VStack>
            </HStack>
            <Switch
              value={isDark}
              onValueChange={(value) => setTheme(value ? 'dark' : 'light')}
              trackColor={{ false: colors.border.default, true: colors.brand.primary }}
              thumbColor={colors.text.inverse}
            />
          </HStack>
        </Box>

        <Button
          variant="outline"
          size="lg"
          onPress={handleLogout}
          style={[styles.logoutButton, { borderColor: colors.semantic.error }]}
        >
          Logout
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSafeArea: {},
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  scrollView: { flex: 1 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  profileCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  avatarContainer: { marginBottom: Spacing.md },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 28, fontWeight: '700' },
  profileName: { fontSize: 20, fontWeight: '700', marginBottom: Spacing.xs },
  roleBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  roleBadgeText: { fontSize: 13, fontWeight: '600' },
  switcherHeading: { fontSize: 15, fontWeight: '700', marginBottom: 2 },
  roleGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roleOption: {
    width: '48%',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  roleOptionTitle: { fontSize: 13, fontWeight: '700' },
  roleOptionSub: { fontSize: 11, marginTop: 2 },
  infoSection: { marginBottom: Spacing.lg },
  infoCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoLabel: { fontSize: 12, marginBottom: 2 },
  infoValue: { fontSize: 15, fontWeight: '500' },
  logoutButton: { marginTop: Spacing.md },
  themeCard: { marginBottom: Spacing.md },
});
