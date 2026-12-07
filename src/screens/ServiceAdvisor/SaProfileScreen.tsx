import {
  ActionButton,
  CardSurface,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import { useServiceAdvisorScope } from '@/hooks/useServiceAdvisorScope';
import { logoutUser } from '@/store/authStore';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export function SaProfileScreen() {
  const {
    store,
    authUser,
    liveUser,
    liveRole,
    branch,
    branchShortName,
    teamLeads,
  } = useServiceAdvisorScope();

  if (!liveUser || !liveRole) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Profile" subtitle="Account access removed" />
        <View style={{ padding: FESpacing.lg, gap: 12 }}>
          <CardSurface style={{ borderColor: FEColors.dangerBorder, backgroundColor: FEColors.dangerBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.dangerText }}>
              {authUser?.name ?? 'User'} is no longer active in this organization.
            </Text>
          </CardSurface>
          <ActionButton label="Sign Out" variant="outline" onPress={logoutUser} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Service Advisor Profile"
        subtitle={`${branchShortName} · Single Role`}
        rightAction={<StatusPill label={liveUser.empId} tone="indigo" />}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <CardSurface style={{ gap: 12 }}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{liveUser.name.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>{liveUser.name}</Text>
              <Text style={styles.userEmail}>
                {liveUser.email} · {liveUser.phone}
              </Text>
            </View>
            <StatusPill label={liveRole.name} tone="indigo" />
          </View>

          <View style={styles.metaGrid}>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>MANDATORY BRANCH (SINGLE)</Text>
              <Text style={styles.metaValue}>{branch?.name ?? branchShortName}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>REPORTING MANAGER (TL)</Text>
              <Text style={styles.metaValue}>{liveUser.reportingToName ?? 'Unassigned'}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>MODULE FIELD POLICY</Text>
              <Text style={styles.metaValue}>None (All branch modules)</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>ROLE POLICY</Text>
              <Text style={styles.metaValue}>Single-role Locked</Text>
            </View>
          </View>
        </CardSurface>

        <CardSurface style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>Branch Team Leads ({teamLeads.length})</Text>
          {teamLeads.map((tl) => {
            const isMine = tl.name === liveUser.reportingToName;
            return (
              <View key={tl.userId} style={styles.kvRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Ionicons
                    name={isMine ? 'person-circle' : 'person-outline'}
                    size={18}
                    color={isMine ? FEColors.primary : FEColors.textMuted}
                  />
                  <Text style={[styles.kvKey, isMine && { fontWeight: '700', color: FEColors.textPrimary }]}>
                    {tl.name} ({tl.empId})
                  </Text>
                </View>
                {isMine ? <StatusPill label="Assigned TL" tone="indigo" /> : null}
              </View>
            );
          })}
        </CardSurface>

        <CardSurface style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>Live Lead Windows (SuperAdmin Synced)</Text>
          {store.leadRules.map((lr) => (
            <View key={lr.key} style={styles.kvRow}>
              <Text style={styles.kvKey}>{lr.label}</Text>
              <Text style={styles.kvVal}>{lr.defaultDays} days</Text>
            </View>
          ))}
        </CardSurface>

        <ActionButton
          label="Sign Out"
          variant="outline"
          icon="log-out-outline"
          onPress={logoutUser}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: FEColors.background },
  content: { padding: FESpacing.lg, gap: 12, paddingBottom: 32 },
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
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaBox: {
    width: '48.5%',
    backgroundColor: FEColors.background,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    padding: 10,
  },
  metaLabel: { fontSize: 10, fontWeight: '700', color: FEColors.textMuted },
  metaValue: { fontSize: 12, fontWeight: '600', color: FEColors.textPrimary, marginTop: 3 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  kvKey: { fontSize: 12, color: FEColors.textSecondary },
  kvVal: { fontSize: 12, fontWeight: '700', color: FEColors.textPrimary },
});
