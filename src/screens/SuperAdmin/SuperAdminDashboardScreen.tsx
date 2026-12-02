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

export function SuperAdminDashboardScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const router = useRouter();
  const snap = useMobileMockStore();

  const [selectedBranchId, setSelectedBranchId] = useState<number>(0);
  const [period, setPeriod] = useState<PeriodKey>('month');
  const [expandedBranchId, setExpandedBranchId] = useState<number | null>(null);

  const periodFactor = PERIODS.find((p) => p.key === period)?.factor ?? 1;

  const metrics = useMemo(() => {
    const branches = selectedBranchId
      ? snap.branches.filter((b) => b.id === selectedBranchId)
      : snap.branches;

    const totalRevenue = Math.round(
      branches.reduce((s, b) => s + b.generatedRevenue, 0) * periodFactor,
    );
    const qualifiedRevenue = Math.round(
      branches.reduce((s, b) => s + b.potentialRevenue, 0) * periodFactor,
    );
    const saRevenue = Math.round(totalRevenue * 0.42);
    const backendRevenue = totalRevenue - saRevenue;

    const qualifiedLeads = Math.max(
      1,
      Math.round(branches.reduce((s, b) => s + b.qualifiedLeads, 0) * periodFactor),
    );
    const convertedLeads = Math.max(
      1,
      Math.round(branches.reduce((s, b) => s + b.convertedLeads, 0) * periodFactor),
    );
    const totalLeads = Math.round(qualifiedLeads * 1.52);
    const coldLeads = Math.max(0, totalLeads - qualifiedLeads);

    const followUp = Math.round(qualifiedLeads * 0.34);
    const outOfReach = Math.round(qualifiedLeads * 0.19);
    const confirmed = Math.round(qualifiedLeads * 0.31);
    const lost = Math.max(0, qualifiedLeads - followUp - outOfReach - confirmed);

    const pendingApprovals = snap.payouts.filter(
      (p) => p.status === 'Waiting for approval' || p.status === 'On hold',
    ).length;

    const maxModRev = Math.max(
      1,
      ...snap.moduleRates.map((m) => (m.qualified + 1) * (m.rate * 42)),
    );

    const moduleBars = snap.moduleRates.map((m) => {
      const estRev = Math.round(
        (m.qualified + 2) * (m.rate * 40) * (selectedBranchId ? 0.25 : 1) * periodFactor,
      );
      return {
        name: m.name,
        color: m.color,
        revenue: estRev,
        pct: Math.min(100, Math.round((estRev / (maxModRev * periodFactor)) * 100)),
      };
    });

    return {
      branches,
      totalRevenue,
      qualifiedRevenue,
      saRevenue,
      backendRevenue,
      totalLeads,
      qualifiedLeads,
      convertedLeads,
      coldLeads,
      qualPct: Math.round((qualifiedLeads / Math.max(1, totalLeads)) * 100),
      convPct: Math.round((convertedLeads / Math.max(1, qualifiedLeads)) * 100),
      stages: [
        { label: 'Follow Up', count: followUp, color: '#0284C7', bg: '#E0F2FE' },
        { label: 'Out of Reach', count: outOfReach, color: '#4B5563', bg: '#F3F4F6' },
        { label: 'Confirmed', count: confirmed, color: '#059669', bg: '#D1FAE5' },
        { label: 'Lead Lost', count: lost, color: '#E11D48', bg: '#FFE4E6' },
      ],
      pendingApprovals,
      moduleBars,
    };
  }, [snap.branches, snap.moduleRates, snap.payouts, selectedBranchId, periodFactor]);

  const quickLinks = [
    { label: 'All Leads', sub: `${snap.leads.length} active`, icon: 'list-outline' as const, path: '/(tabs)/sa-leads', tint: colors.text.primary },
    { label: 'Payout Approvals', sub: `${metrics.pendingApprovals} pending`, icon: 'wallet-outline' as const, path: '/(tabs)/role-workspace', tint: colors.text.primary },
    { label: 'Onboarding & Rules', sub: `${snap.branches.length} branches`, icon: 'people-outline' as const, path: '/(tabs)/sa-admin', tint: colors.text.primary },
    { label: 'Leaderboard', sub: 'SA rankings', icon: 'trophy-outline' as const, path: '/(tabs)/leaderboard', tint: colors.text.primary },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.header.text }]}>ServiceMetrik Dashboard</Text>
            <Text style={[styles.headerSub, { color: colors.text.secondary }]}>
              SuperAdmin ({user?.displayName}) · Executive Overview &amp; Analytics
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
        {/* Branch Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          <Pressable
            onPress={() => setSelectedBranchId(0)}
            style={[
              styles.chip,
              {
                backgroundColor: selectedBranchId === 0 ? colors.brand.primary : colors.background.card,
                borderColor: selectedBranchId === 0 ? colors.brand.primary : colors.border.light,
              },
            ]}
          >
            <Text style={[styles.chipText, { color: selectedBranchId === 0 ? '#FFFFFF' : colors.text.primary }]}>
              All Branches ({snap.branches.length})
            </Text>
          </Pressable>
          {snap.branches.map((b) => {
            const active = selectedBranchId === b.id;
            return (
              <Pressable
                key={b.id}
                onPress={() => setSelectedBranchId(b.id)}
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

        {/* Period Filter */}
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

        {/* Quick Navigation Mirroring Web Sidebar */}
        <View style={styles.quickGrid}>
          {quickLinks.map((q) => (
            <Pressable
              key={q.label}
              onPress={() => router.push(q.path as any)}
              style={[styles.quickCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
            >
              <View style={[styles.quickIcon, { backgroundColor: colors.background.tertiary }]}>
                <Ionicons name={q.icon} size={17} color={q.tint} />
              </View>
              <Text style={[styles.quickLabel, { color: colors.text.primary }]}>{q.label}</Text>
              <Text style={[styles.quickSub, { color: colors.text.secondary }]}>{q.sub}</Text>
            </Pressable>
          ))}
        </View>

        {/* Revenue Metrics Card matching service_metrik_fe_admin clean white surface */}
        <View style={[styles.heroCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.heroLabel, { color: colors.text.secondary }]}>TOTAL REVENUE GENERATED</Text>
          <Text style={[styles.heroValue, { color: colors.text.primary }]}>{formatINR(metrics.totalRevenue)}</Text>
          <Text style={[styles.heroSub, { color: colors.text.secondary }]}>
            Qualified pipeline: {formatINR(metrics.qualifiedRevenue)}
          </Text>
          <View style={styles.splitRow}>
            <View style={[styles.splitBox, { backgroundColor: colors.background.tertiary }]}>
              <Text style={[styles.splitLabel, { color: colors.text.secondary }]}>SA Revenue</Text>
              <Text style={[styles.splitVal, { color: colors.text.primary }]}>{formatINR(metrics.saRevenue)}</Text>
            </View>
            <View style={[styles.splitBox, { backgroundColor: colors.background.tertiary }]}>
              <Text style={[styles.splitLabel, { color: colors.text.secondary }]}>Backend Revenue</Text>
              <Text style={[styles.splitVal, { color: colors.text.primary }]}>{formatINR(metrics.backendRevenue)}</Text>
            </View>
          </View>
        </View>

        {/* Captured Lead Overview */}
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          Captured Lead Overview
        </Text>
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>TOTAL</Text>
            <Text style={[styles.kpiVal, { color: colors.text.primary }]}>{metrics.totalLeads}</Text>
            <Text style={[styles.kpiSub, { color: colors.text.tertiary }]}>{metrics.coldLeads} cold</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>QUALIFIED</Text>
            <Text style={[styles.kpiVal, { color: '#4F46E5' }]}>{metrics.qualifiedLeads}</Text>
            <Text style={[styles.kpiSub, { color: colors.text.tertiary }]}>{metrics.qualPct}% of total</Text>
          </View>
          <View style={[styles.kpiCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>CONVERTED</Text>
            <Text style={[styles.kpiVal, { color: '#059669' }]}>{metrics.convertedLeads}</Text>
            <Text style={[styles.kpiSub, { color: colors.text.tertiary }]}>{metrics.convPct}% of qual</Text>
          </View>
        </View>

        {/* Qualified Lead Stages */}
        <View style={styles.stageGrid}>
          {metrics.stages.map((s) => (
            <View
              key={s.label}
              style={[styles.stageBox, { backgroundColor: s.bg }]}
            >
              <Text style={[styles.stageCount, { color: s.color }]}>{s.count}</Text>
              <Text style={[styles.stageLabel, { color: s.color }]}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Analytics: Revenue by Module */}
        <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Analytics · Revenue by Module
          </Text>
          {metrics.moduleBars.map((m) => (
            <View key={m.name} style={styles.modRow}>
              <View style={styles.rowBetween}>
                <Text style={[styles.modName, { color: colors.text.primary }]}>{m.name}</Text>
                <Text style={[styles.modVal, { color: colors.text.primary }]}>{formatINR(m.revenue)}</Text>
              </View>
              <View style={[styles.track, { backgroundColor: colors.background.tertiary }]}>
                <View style={[styles.fill, { width: `${m.pct}%`, backgroundColor: m.color }]} />
              </View>
            </View>
          ))}
        </View>

        {/* Analytics: Branch Conversion Summary */}
        <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            Analytics · Branch Conversion Summary
          </Text>
          {metrics.branches.map((b) => {
            const isOpen = expandedBranchId === b.id;
            const convPct = b.qualifiedLeads > 0 ? Math.round((b.convertedLeads / b.qualifiedLeads) * 100) : 0;
            const scaledRev = Math.round(b.generatedRevenue * periodFactor);
            const scaledQual = Math.round(b.qualifiedLeads * periodFactor);
            const scaledConv = Math.round(b.convertedLeads * periodFactor);
            return (
              <Pressable
                key={b.id}
                onPress={() => setExpandedBranchId(isOpen ? null : b.id)}
                style={[styles.branchItem, { borderTopColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.branchName, { color: colors.text.primary }]}>{b.name}</Text>
                    <Text style={[styles.branchSub, { color: colors.text.secondary }]}>
                      {scaledQual} qual · {scaledConv} conv ({convPct}%)
                    </Text>
                  </View>
                  <Text style={[styles.branchRev, { color: '#059669' }]}>{formatINR(scaledRev)}</Text>
                </View>
                {isOpen && (
                  <View style={[styles.branchDetails, { backgroundColor: colors.background.tertiary }]}>
                    <Text style={[styles.branchSub, { color: colors.text.secondary }]}>
                      Qualified Pipeline: {formatINR(b.potentialRevenue * periodFactor)} · SA / Backend Active
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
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
  },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 11, marginTop: 2 },
  switchBtn: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  switchBtnText: { fontSize: 11, fontWeight: '600' },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  chipRow: { flexGrow: 0, marginBottom: Spacing.sm },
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
    paddingVertical: 6,
    alignItems: 'center',
  },
  periodText: { fontSize: 11, fontWeight: '700' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md },
  quickCard: {
    width: '48.5%',
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  quickIcon: {
    width: 30,
    height: 30,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLabel: { fontSize: 13, fontWeight: '700' },
  quickSub: { fontSize: 11, marginTop: 1 },
  heroCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  heroLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  heroValue: { fontSize: 28, fontWeight: '800', marginTop: 4 },
  heroSub: { fontSize: 12, marginTop: 2 },
  splitRow: { flexDirection: 'row', gap: 10, marginTop: Spacing.md },
  splitBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
  },
  splitLabel: { fontSize: 11 },
  splitVal: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: Spacing.sm },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.sm },
  kpiCard: { flex: 1, borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.sm },
  kpiLabel: { fontSize: 10, fontWeight: '700' },
  kpiVal: { fontSize: 18, fontWeight: '800', marginTop: 3 },
  kpiSub: { fontSize: 11, marginTop: 1 },
  stageGrid: { flexDirection: 'row', gap: 6, marginBottom: Spacing.lg },
  stageBox: { flex: 1, borderRadius: BorderRadius.md, paddingVertical: 8, paddingHorizontal: 6, alignItems: 'center' },
  stageCount: { fontSize: 15, fontWeight: '800' },
  stageLabel: { fontSize: 10, fontWeight: '600', marginTop: 2, textAlign: 'center' },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  modRow: { marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  modName: { fontSize: 12, fontWeight: '600' },
  modVal: { fontSize: 12, fontWeight: '700' },
  track: { height: 6, borderRadius: 999, marginTop: 4, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 999 },
  branchItem: { paddingVertical: 10, borderTopWidth: 1 },
  branchName: { fontSize: 13, fontWeight: '700' },
  branchSub: { fontSize: 11, marginTop: 2 },
  branchRev: { fontSize: 13, fontWeight: '700' },
  branchDetails: { borderRadius: BorderRadius.md, padding: 8, marginTop: 6 },
});
