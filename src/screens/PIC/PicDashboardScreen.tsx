import { useMobileMockStore } from '@/data/mobileMockStore';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type PeriodKey = 'today' | 'week' | 'month' | 'quarter';

const PERIODS: Array<{ key: PeriodKey; label: string; factor: number }> = [
  { key: 'today', label: 'Today', factor: 0.14 },
  { key: 'week', label: 'This Week', factor: 0.36 },
  { key: 'month', label: 'This Month', factor: 1 },
  { key: 'quarter', label: 'Quarter', factor: 2.6 },
];

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

export function PicDashboardScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const router = useRouter();
  const snap = useMobileMockStore();

  const role = user?.role ?? 'Primary PIC';
  const isModuleManager = role === 'Module Manager';
  const isSecondary = role === 'Secondary PIC';
  const isBranchPic = role === 'Branch PIC';

  const [period, setPeriod] = useState<PeriodKey>('month');
  const [branchFilter, setBranchFilter] = useState<number>(isModuleManager ? 0 : (user?.branchId || 1));

  const factor = PERIODS.find((p) => p.key === period)?.factor ?? 1;

  const scopedLeads = useMemo(() => {
    return snap.leads.filter((l) => {
      if (isSecondary) return l.assignedPicId === (user?.userId ?? 12);
      if (isModuleManager) {
        const modMatch = user?.submoduleName ? l.submodule === user.submoduleName : true;
        const brMatch = branchFilter ? l.branchId === branchFilter : true;
        return modMatch && brMatch;
      }
      if (isBranchPic) return l.branchId === (user?.branchId || 20);
      return l.submodule === (user?.submoduleName ?? 'Insurance') || l.branchId === (user?.branchId || 1);
    });
  }, [snap.leads, isSecondary, isModuleManager, isBranchPic, user?.userId, user?.submoduleName, user?.branchId, branchFilter]);

  const stats = useMemo(() => {
    const baseRev = scopedLeads.reduce((s, l) => s + l.generatedRevenue, 0) + (isModuleManager ? 485000 : isSecondary ? 64000 : 192000);
    const basePipe = scopedLeads.reduce((s, l) => s + l.potentialRevenue, 0) + (isModuleManager ? 920000 : isSecondary ? 140000 : 340000);
    const convertedRev = Math.round(baseRev * factor);
    const qualifiedPipe = Math.round(basePipe * factor);
    const total = Math.max(scopedLeads.length, Math.round((scopedLeads.length + (isModuleManager ? 48 : 16)) * factor));
    const converted = Math.max(
      scopedLeads.filter((l) => l.status === 'Converted' || l.status === 'Confirmed').length,
      Math.round((isModuleManager ? 24 : 7) * factor),
    );
    const unassigned = scopedLeads.filter((l) => !l.assignedPicId).length;
    const followUps = scopedLeads.filter((l) => l.status === 'Follow Up' || l.status === 'Hot').length;
    const convPct = total > 0 ? Math.min(100, Math.round((converted / total) * 100)) : 0;

    return { convertedRev, qualifiedPipe, total, converted, unassigned, followUps, convPct };
  }, [scopedLeads, factor, isModuleManager, isSecondary]);

  const scopedTeam = useMemo(() => {
    return snap.orgUsers.filter((u) => {
      if (isModuleManager) return u.roleName.includes(user?.submoduleName ?? 'Insurance');
      if (isBranchPic) return u.branchIds.includes(user?.branchId || 20);
      return u.branchIds.includes(user?.branchId || 1) && (u.roleName.includes('PIC') || u.roleName === 'Service Advisor');
    });
  }, [snap.orgUsers, isModuleManager, isBranchPic, user?.submoduleName, user?.branchId]);

  const stages = [
    { label: 'Qualified', count: scopedLeads.filter((l) => l.status === 'Qualified').length },
    { label: 'Hot', count: scopedLeads.filter((l) => l.status === 'Hot').length },
    { label: 'Follow Up', count: scopedLeads.filter((l) => l.status === 'Follow Up').length },
    { label: 'Confirmed', count: scopedLeads.filter((l) => l.status === 'Confirmed').length },
    { label: 'Converted', count: scopedLeads.filter((l) => l.status === 'Converted').length },
    { label: 'Out of Reach', count: scopedLeads.filter((l) => l.status === 'Out of Reach').length },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { color: colors.header.text }]}>
              {user?.roleTitle}
            </Text>
            <Text style={[styles.headerSub, { color: colors.text.secondary }]}>
              {user?.displayName} · {user?.branchName}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            style={[styles.switchBtn, { backgroundColor: colors.background.tertiary, borderColor: colors.border.light }]}
          >
            <Text style={[styles.switchBtnText, { color: colors.text.primary }]}>Switch Role</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Module Manager Branch Filter */}
        {isModuleManager && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            <Pressable
              onPress={() => setBranchFilter(0)}
              style={[
                styles.chip,
                {
                  backgroundColor: branchFilter === 0 ? colors.brand.primary : colors.background.card,
                  borderColor: branchFilter === 0 ? colors.brand.primary : colors.border.light,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: branchFilter === 0 ? '#FFFFFF' : colors.text.primary }]}>
                All Branches ({snap.branches.length})
              </Text>
            </Pressable>
            {snap.branches.map((b) => {
              const active = branchFilter === b.id;
              return (
                <Pressable
                  key={b.id}
                  onPress={() => setBranchFilter(b.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? colors.brand.primary : colors.background.card,
                      borderColor: active ? colors.brand.primary : colors.border.light,
                    },
                  ]}
                >
                  <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                    {b.name.replace('Nandi Toyota ', '')}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {/* Period Tabs */}
        <View style={styles.periodBar}>
          {PERIODS.map((p) => {
            const active = period === p.key;
            return (
              <Pressable
                key={p.key}
                onPress={() => setPeriod(p.key)}
                style={[
                  styles.periodTab,
                  {
                    backgroundColor: active ? colors.brand.primary : colors.background.card,
                    borderColor: active ? colors.brand.primary : colors.border.light,
                  },
                ]}
              >
                <Text style={[styles.periodText, { color: active ? '#FFFFFF' : colors.text.secondary }]}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Clean White Metric Cards matching service_metrik_fe_admin */}
        <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.cardLabel, { color: colors.text.secondary }]}>CONVERTED REVENUE</Text>
              <Text style={[styles.heroValue, { color: colors.text.primary }]}>{formatINR(stats.convertedRev)}</Text>
            </View>
            <View style={[styles.iconBadge, { backgroundColor: colors.background.tertiary }]}>
              <Ionicons name="trending-up" size={18} color={colors.text.primary} />
            </View>
          </View>
          <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
            Qualified Pipeline: <Text style={{ fontWeight: '700', color: '#059669' }}>{formatINR(stats.qualifiedPipe)}</Text> · {stats.convPct}% conversion
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: colors.background.tertiary, marginTop: 10 }]}>
            <View style={[styles.progressFill, { width: `${stats.convPct}%`, backgroundColor: '#0F172A' }]} />
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.cardLabel, { color: colors.text.secondary }]}>SCOPED LEADS</Text>
            <Text style={[styles.kpiVal, { color: colors.text.primary }]}>{stats.total}</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.cardLabel, { color: colors.text.secondary }]}>
              {isSecondary ? 'FOLLOW UPS' : 'UNASSIGNED'}
            </Text>
            <Text style={[styles.kpiVal, { color: '#D97706' }]}>
              {isSecondary ? stats.followUps : stats.unassigned}
            </Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.cardLabel, { color: colors.text.secondary }]}>CONVERTED</Text>
            <Text style={[styles.kpiVal, { color: '#059669' }]}>{stats.converted}</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          <Pressable
            onPress={() => router.push('/(tabs)/role-workspace')}
            style={[styles.quickBtn, { backgroundColor: colors.brand.primary }]}
          >
            <Text style={styles.quickBtnText}>
              {isSecondary ? 'Open My Lead Queue' : 'Open Lead Queue & Assign'}
            </Text>
          </Pressable>
          <Pressable
            onPress={() =>
              router.push({ pathname: '/vehicle-details', params: { registrationNumber: 'KA01MN4821' } })
            }
            style={[styles.quickBtnOutline, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
          >
            <Text style={[styles.quickBtnOutlineText, { color: colors.text.primary }]}>RC Lookup</Text>
          </Pressable>
        </View>

        {/* Lead Stage Breakdown */}
        <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Live Queue by Status</Text>
          <View style={styles.stageGrid}>
            {stages.map((s) => (
              <View
                key={s.label}
                style={[styles.stageTile, { backgroundColor: colors.background.tertiary, borderColor: colors.border.light }]}
              >
                <Text style={[styles.stageLabel, { color: colors.text.secondary }]}>{s.label}</Text>
                <Text style={[styles.stageVal, { color: colors.text.primary }]}>{s.count}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Team Members in Scope (web screen.onboarding.view read-only) */}
        {!isSecondary && (
          <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
              Team Members in Scope ({scopedTeam.length})
            </Text>
            {scopedTeam.slice(0, 6).map((m) => (
              <View key={m.userId} style={[styles.teamRow, { borderTopColor: colors.border.light }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.teamName, { color: colors.text.primary }]}>
                    {m.name} ({m.empId})
                  </Text>
                  <Text style={[styles.teamSub, { color: colors.text.secondary }]}>
                    {m.roleName} · {m.reportingToName ? `Reports to ${m.reportingToName}` : 'Org Role'}
                  </Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: m.isActive ? '#ECFDF5' : '#F1F5F9' }]}>
                  <Text style={[styles.statusPillText, { color: m.isActive ? '#047857' : '#64748B' }]}>
                    {m.isActive ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    gap: 10,
  },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 2 },
  switchBtn: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  switchBtnText: { fontSize: 11, fontWeight: '600' },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  chipRow: { marginBottom: Spacing.sm },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  periodBar: { flexDirection: 'row', gap: 6, marginBottom: Spacing.md },
  periodTab: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingVertical: 7,
    alignItems: 'center',
  },
  periodText: { fontSize: 11, fontWeight: '600' },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  heroValue: { fontSize: 26, fontWeight: '800', marginTop: 4 },
  cardSub: { fontSize: 12, marginTop: 4 },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressTrack: { height: 6, borderRadius: 999, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 999 },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  kpiBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  kpiVal: { fontSize: 18, fontWeight: '800', marginTop: 2 },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  quickBtn: {
    flex: 2,
    borderRadius: BorderRadius.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  quickBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  quickBtnOutline: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingVertical: 11,
    alignItems: 'center',
  },
  quickBtnOutlineText: { fontSize: 13, fontWeight: '700' },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: Spacing.sm },
  stageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stageTile: {
    width: '48%',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stageLabel: { fontSize: 12, fontWeight: '600' },
  stageVal: { fontSize: 14, fontWeight: '800' },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  teamName: { fontSize: 13, fontWeight: '600' },
  teamSub: { fontSize: 11, marginTop: 1 },
  statusPill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  statusPillText: { fontSize: 11, fontWeight: '600' },
});
