import {
  ActionButton,
  CardSurface,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import { useSuperAdminStore } from '@/data/superAdminStore';
import { logoutUser, useAuth } from '@/store/authStore';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export default function HomeScreen() {
  const { user } = useAuth();
  const store = useSuperAdminStore();

  const liveUser = useMemo(() => {
    if (!user) return undefined;
    return store.users.find(
      (u) => u.email.toLowerCase() === user.email.toLowerCase() || u.userId === user.id,
    );
  }, [store.users, user]);

  const liveRole = useMemo(() => {
    if (!liveUser) return undefined;
    return store.roles.find((r) => r.id === liveUser.roleId);
  }, [store.roles, liveUser]);

  const branchNames = useMemo(() => {
    if (!liveUser) return [];
    if (liveUser.branchIds.length === store.branches.length) {
      return [`All Branches (${store.branches.length})`];
    }
    return liveUser.branchIds
      .map((id) => store.branches.find((b) => b.id === id)?.name)
      .filter((x): x is string => Boolean(x));
  }, [store.branches, liveUser]);

  const activePlan = useMemo(
    () => store.incentivePlans.find((p) => p.status === 'active'),
    [store.incentivePlans],
  );

  const roleIncentiveType: 'SA' | 'BSA' | null = useMemo(() => {
    const sys = liveRole?.systemRole ?? user?.systemRole;
    if (sys === 'Service Advisor') return 'SA';
    if (sys === 'PIC') return 'BSA';
    return null;
  }, [liveRole?.systemRole, user?.systemRole]);

  const applicableRates = useMemo(() => {
    if (!activePlan || !roleIncentiveType) return [];
    return activePlan.rates.filter(
      (r) =>
        r.roleName === roleIncentiveType &&
        (!liveUser || liveUser.submodules.includes(r.submodule)),
    );
  }, [activePlan, roleIncentiveType, liveUser]);

  const visibleVisitReasons = useMemo(() => {
    return store.purposeOfVisits.filter((pv) => {
      if (!pv.isActive) return false;
      if (pv.visibleTo === 'Both') return true;
      if (roleIncentiveType === 'SA') return pv.visibleTo === 'SA';
      if (roleIncentiveType === 'BSA') return pv.visibleTo === 'BSA';
      return true;
    });
  }, [store.purposeOfVisits, roleIncentiveType]);

  const activeSwitches = useMemo(() => {
    if (!liveUser) return [];
    return store.incentiveSwitches.filter(
      (sw) =>
        liveUser.branchIds.includes(sw.branchId) &&
        liveUser.submodules.includes(sw.submodule),
    );
  }, [store.incentiveSwitches, liveUser]);

  if (!user) return null;

  if (!liveUser || !liveRole) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Access Revoked" subtitle="Account removed by SuperAdmin" />
        <View style={{ padding: FESpacing.lg, gap: 14 }}>
          <CardSurface style={{ borderColor: FEColors.dangerBorder, backgroundColor: FEColors.dangerBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.dangerText }}>
              {user.name} ({user.email}) is no longer active in this organization.
            </Text>
          </CardSurface>
          <ActionButton label="Return to Login" variant="outline" onPress={logoutUser} />
        </View>
      </View>
    );
  }

  const mobileEnabled = liveRole.platforms.includes('mobile');
  const webEnabled = liveRole.platforms.includes('web');

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="ServiceMetrik"
        subtitle={`Signed in as ${liveRole.name}`}
        rightAction={<StatusPill label={liveUser.empId} tone="neutral" />}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Identity + Live Governance Banner */}
        <CardSurface style={{ gap: 12 }}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{liveUser.name.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{liveUser.name}</Text>
              <Text style={styles.userEmail}>{liveUser.email}</Text>
            </View>
            <StatusPill
              label={mobileEnabled ? 'Mobile Active' : 'Web-Only'}
              tone={mobileEnabled ? 'success' : 'warning'}
            />
          </View>

          {!mobileEnabled ? (
            <View style={styles.warnBox}>
              <Ionicons name="information-circle-outline" size={16} color={FEColors.warningText} />
              <Text style={styles.warnText}>
                Mobile app access is disabled for {liveRole.name} in SuperAdmin Roles & Access. Enable Mobile in SuperAdmin Configuration to unlock mobile screens.
              </Text>
            </View>
          ) : null}

          <View style={styles.metaGrid}>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>LIVE ROLE</Text>
              <Text style={styles.metaValue}>{liveRole.name}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>PLATFORMS</Text>
              <Text style={styles.metaValue}>
                {[webEnabled ? 'Web' : null, mobileEnabled ? 'Mobile' : null].filter(Boolean).join(' · ') || 'None'}
              </Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>BRANCH SCOPE</Text>
              <Text style={styles.metaValue} numberOfLines={2}>
                {branchNames.join(', ') || 'Unassigned'}
              </Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>SUBMODULES</Text>
              <Text style={styles.metaValue} numberOfLines={2}>
                {liveUser.submodules.length > 0 ? liveUser.submodules.join(', ') : 'Org / Role Level'}
              </Text>
            </View>
          </View>

          {liveUser.reportingToName ? (
            <Text style={styles.subMeta}>
              Reporting Manager: <Text style={styles.bold}>{liveUser.reportingToName}</Text>
            </Text>
          ) : null}
          {liveUser.additionalRoles.length > 0 ? (
            <Text style={styles.subMeta}>
              Additional Roles: <Text style={styles.bold}>{liveUser.additionalRoles.join(', ')}</Text>
            </Text>
          ) : null}
        </CardSurface>

        {/* Live Screens & Capability Permissions controlled by SuperAdmin */}
        <CardSurface style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Live Role Access (Synced from SuperAdmin)</Text>
          <View style={styles.tagWrap}>
            {liveRole.permissions.map((p) => (
              <StatusPill key={p} label={p} tone="neutral" />
            ))}
          </View>
          {liveRole.mobileScreens.length > 0 ? (
            <Text style={styles.subMeta}>
              Mobile screens: {liveRole.mobileScreens.join(', ')}
            </Text>
          ) : null}
          {liveRole.webScreens.length > 0 ? (
            <Text style={styles.subMeta}>
              Web screens: {liveRole.webScreens.join(', ')}
            </Text>
          ) : null}
        </CardSurface>

        {/* Live Incentive Rates & Branch Switches for SA / BSA */}
        {applicableRates.length > 0 ? (
          <CardSurface style={{ gap: 8 }}>
            <Text style={styles.sectionTitle}>
              Active Incentive Rates ({activePlan?.version ?? 'Current'})
            </Text>
            {applicableRates.map((r, i) => (
              <View key={`${r.submodule}-${i}`} style={styles.kvRow}>
                <Text style={styles.kvKey}>{r.roleName} · {r.submodule}</Text>
                <Text style={styles.kvVal}>₹{r.amount} / lead</Text>
              </View>
            ))}
            {activeSwitches.length > 0 ? (
              <View style={{ marginTop: 4, gap: 4 }}>
                <Text style={styles.metaLabel}>BRANCH INCENTIVE SWITCHES</Text>
                {activeSwitches.slice(0, 4).map((sw) => (
                  <View key={sw.id} style={styles.kvRow}>
                    <Text style={styles.kvKey}>{sw.branchName} · {sw.submodule}</Text>
                    <StatusPill label={sw.enabled ? 'Enabled' : 'Paused'} tone={sw.enabled ? 'success' : 'danger'} />
                  </View>
                ))}
              </View>
            ) : null}
          </CardSurface>
        ) : null}

        {/* Live Purpose of Visit & Lead Rules */}
        <CardSurface style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>Active Visit Reasons & Lead Windows</Text>
          <View style={styles.tagWrap}>
            {visibleVisitReasons.map((pv) => (
              <StatusPill key={pv.id} label={pv.reason} tone="neutral" />
            ))}
          </View>
          <View style={{ marginTop: 6, gap: 4 }}>
            {store.leadRules.map((lr) => (
              <View key={lr.key} style={styles.kvRow}>
                <Text style={styles.kvKey}>{lr.label}</Text>
                <Text style={styles.kvVal}>{lr.defaultDays} days</Text>
              </View>
            ))}
          </View>
        </CardSurface>

        <CardSurface style={{ backgroundColor: FEColors.muted }}>
          <Text style={styles.noticeTitle}>Ready to build {liveRole.name} screens</Text>
          <Text style={styles.noticeText}>
            Changes made by SuperAdmin in Roles, Onboarding, Incentive Plans, Branch Switches, Lead Rules, or Settings reflect here automatically.
          </Text>
        </CardSurface>

        <ActionButton label="Sign Out" variant="outline" icon="log-out-outline" onPress={logoutUser} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FEColors.background },
  content: { padding: FESpacing.lg, paddingBottom: 40, gap: 12 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: FEColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  userName: { fontSize: 16, fontWeight: '700', color: FEColors.textPrimary },
  userEmail: { fontSize: 12, color: FEColors.textMuted, marginTop: 2 },
  warnBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: FEColors.warningBg,
    borderWidth: 1,
    borderColor: FEColors.warningBorder,
    borderRadius: FERadius.md,
    padding: 10,
  },
  warnText: { flex: 1, fontSize: 12, color: FEColors.warningText },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaBox: {
    width: '48.5%',
    backgroundColor: FEColors.background,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    padding: 10,
  },
  metaLabel: { fontSize: 10, fontWeight: '700', color: FEColors.textMuted, letterSpacing: 0.4 },
  metaValue: { fontSize: 12, fontWeight: '600', color: FEColors.textPrimary, marginTop: 3 },
  subMeta: { fontSize: 12, color: FEColors.textSecondary },
  bold: { fontWeight: '700', color: FEColors.textPrimary },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  kvKey: { fontSize: 12, color: FEColors.textSecondary },
  kvVal: { fontSize: 12, fontWeight: '700', color: FEColors.textPrimary },
  noticeTitle: { fontSize: 13, fontWeight: '700', color: FEColors.textPrimary },
  noticeText: { fontSize: 12, color: FEColors.textMuted, marginTop: 4, lineHeight: 18 },
});
