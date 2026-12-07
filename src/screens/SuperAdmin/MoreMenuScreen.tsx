import {
  ActionButton,
  CardSurface,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import { useAdminScope } from '@/hooks/useAdminScope';
import { logoutUser, useAuth } from '@/store/authStore';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface HubRowProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  badge?: string;
  iconBg?: string;
  iconColor?: string;
  onPress: () => void;
}

function HubRow({
  icon,
  title,
  subtitle,
  badge,
  iconBg = FEColors.primarySoftBg,
  iconColor = FEColors.primary,
  onPress,
}: HubRowProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      <View style={[styles.iconBox, { backgroundColor: iconBg, borderColor: 'transparent' }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={styles.rowTitle}>{title}</Text>
          {badge ? (
            <View style={styles.miniBadge}>
              <Text style={styles.miniBadgeText}>{badge}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.rowSub} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={FEColors.textSubtle} />
    </Pressable>
  );
}

export function MoreMenuScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    store,
    liveUser,
    liveRole,
    branches,
    submodules,
    reportingDescendants,
    canAccessSettings,
    capabilities,
    isSuperAdmin,
    isAssignedOnly,
    scopeTitle,
  } = useAdminScope();
  const canShowConfig =
    capabilities.screens.roleManagement ||
    capabilities.screens.incentiveConfig ||
    capabilities.screens.leadRules;

  const activePlan = store.incentivePlans.find((p) => p.status === 'active');
  const activeVisitCount = store.purposeOfVisits.filter((p) => p.isActive).length;

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Admin & Reports"
        subtitle={
          isSuperAdmin
            ? 'Configuration, governance & settings'
            : `Scoped Governance · ${scopeTitle}`
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account & Org Summary Card */}
        <CardSurface style={{ gap: 12 }}>
          <View style={styles.profileTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(user?.name ?? 'SA').slice(0, 2).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.profileName}>{user?.name ?? 'Sanjana'}</Text>
              <Text style={styles.profileEmail}>{user?.email ?? 'superadmin@nikhiltoyota.in'}</Text>
            </View>
            <StatusPill label={liveRole?.name ?? user?.roleName ?? 'SuperAdmin'} tone="indigo" />
          </View>
          <View style={styles.orgStrip}>
            <Text style={styles.orgStripText}>
              Nikhil Toyota · {branches.length} Branch{branches.length === 1 ? '' : 'es'} · {submodules.length} Module{submodules.length === 1 ? '' : 's'}
              {reportingDescendants.length > 0 ? ` · ${reportingDescendants.length} Reporting SA${reportingDescendants.length === 1 ? '' : 's'}` : ''}
            </Text>
            {liveUser?.reportingToName ? (
              <Text style={[styles.rowSub, { marginTop: 3 }]}>
                Reporting Manager: <Text style={{ fontWeight: '700', color: FEColors.textPrimary }}>{liveUser.reportingToName}</Text>
              </Text>
            ) : null}
          </View>
        </CardSurface>

        {/* Governance & Configuration Section */}
        {canShowConfig || capabilities.screens.incentiveReports || capabilities.screens.auditLog ? (
          <>
            <Text style={styles.sectionLabel}>GOVERNANCE & CONFIGURATION</Text>
            <CardSurface style={styles.groupCard}>
              {canShowConfig ? (
                <HubRow
                  icon="options-outline"
                  title="Configuration Panel"
                  subtitle={
                    capabilities.screens.roleManagement || capabilities.screens.leadRules
                      ? 'Roles & Access, Incentive Plans & Rates, Lead Rules'
                      : 'Incentive Plans, Rates & Branch Switches'
                  }
                  badge={activePlan ? activePlan.version.split(' ')[0] : undefined}
                  onPress={() => router.push('/superadmin/configuration')}
                />
              ) : null}
              {canShowConfig && capabilities.screens.incentiveReports ? <View style={styles.divider} /> : null}
              {capabilities.screens.incentiveReports ? (
                <HubRow
                  icon="document-text-outline"
                  title="Incentive Reports"
                  subtitle="Earned breakdowns across dimensions & UTR settlement ledger"
                  onPress={() => router.push('/superadmin/reports')}
                />
              ) : null}
              {(canShowConfig || capabilities.screens.incentiveReports) && capabilities.screens.auditLog ? (
                <View style={styles.divider} />
              ) : null}
              {capabilities.screens.auditLog ? (
                <HubRow
                  icon="shield-checkmark-outline"
                  title="Audit Log"
                  subtitle="Timestamped IST history of payout, config & access actions"
                  badge={`${store.auditLogs.length}`}
                  onPress={() => router.push('/superadmin/audit-log')}
                />
              ) : null}
            </CardSurface>
          </>
        ) : null}

        {/* Master Settings Section — SuperAdmin ONLY */}
        {canAccessSettings ? (
          <>
            <Text style={styles.sectionLabel}>MASTER DATA & WORKFLOW SETTINGS</Text>
            <CardSurface style={styles.groupCard}>
              <HubRow
                icon="list-outline"
                title="Purpose of Visit Settings"
                subtitle="Manage active customer visit reasons and SA/BSA visibility"
                badge={`${activeVisitCount} active`}
                onPress={() => router.push('/superadmin/settings')}
              />
            </CardSurface>
          </>
        ) : null}

        {/* Scope Notice */}
        <CardSurface style={{ backgroundColor: FEColors.primarySoftBg, borderColor: FEColors.primarySoftBorder }}>
          <Text style={styles.noteTitle}>
            {isSuperAdmin ? 'SuperAdmin Scope' : `${liveRole?.name ?? 'Branch Admin'} Scope`}
          </Text>
          <Text style={styles.noteBody}>
            {isSuperAdmin
              ? 'Full organization governance active across Dashboard, Leads, Payouts, Team Onboarding, Configuration, Incentive Reports, Audit Log, and Visit Settings.'
              : liveRole?.policyKind === 'pic'
                ? `Single-branch PIC workspace for ${branches[0]?.name ?? 'branch'} (${submodules[0]?.name ?? 'module'}): ${
                    isAssignedOnly
                      ? 'Assigned leads only · status & detail updates'
                      : capabilities.leadsAssign
                        ? 'Branch module queue · assign & update leads'
                        : 'Branch module queue · view & update leads'
                  }.${liveUser?.reportingToName ? ` Reports to ${liveUser.reportingToName}.` : ''}`
                : liveRole?.systemRole === 'Team Lead'
                  ? `Team Lead workspace across ${branches.map((b) => b.name.replace('Nandi Toyota ', '')).join(', ')}. Scoped to ${reportingDescendants.length} reporting Service Advisor(s) across Dashboard & Leads.`
                  : liveRole?.systemRole === 'Finance'
                    ? `Finance & Incentives workspace across all ${branches.length} branches: Prepare payout requests, Export sheets, Confirm UTR settlements, Manage Incentive Plans & View Reports. Roles, Lead Rules, Audit Log & Settings are restricted to SuperAdmin.`
                    : `Scoped access across ${branches.map((b) => b.name.replace('Nandi Toyota ', '')).join(', ')} (${submodules.map((s) => s.name).join(', ')}). Org-wide Roles, Lead Rules, Audit Log, UTR Settlement & Settings are restricted to SuperAdmin.`}
          </Text>
        </CardSurface>

        <ActionButton
          label="Sign Out"
          variant="danger"
          icon="log-out-outline"
          onPress={() => logoutUser()}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: FEColors.background,
  },
  content: {
    padding: FESpacing.lg,
    gap: 12,
    paddingBottom: 32,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: FEColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  profileName: {
    fontSize: 15,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  profileEmail: {
    fontSize: 12,
    color: FEColors.textMuted,
  },
  orgStrip: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
  },
  orgStripText: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: FEColors.textMuted,
    marginTop: 4,
  },
  groupCard: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: FERadius.md,
    backgroundColor: FEColors.muted,
    borderWidth: 1,
    borderColor: FEColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  rowSub: {
    fontSize: 12,
    color: FEColors.textMuted,
  },
  miniBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: FERadius.sm,
    backgroundColor: FEColors.muted,
    borderWidth: 1,
    borderColor: FEColors.border,
  },
  miniBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: FEColors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: FEColors.border,
    marginLeft: 62,
  },
  noteTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textPrimary,
    marginBottom: 3,
  },
  noteBody: {
    fontSize: 12,
    color: FEColors.textMuted,
    lineHeight: 17,
  },
});
