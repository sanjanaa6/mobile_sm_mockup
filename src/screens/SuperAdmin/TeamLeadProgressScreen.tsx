import {
  ActionButton,
  BottomSheetModal,
  CardSurface,
  FilterChip,
  KpiTile,
  ProgressBar,
  ScreenHeader,
  SearchField,
  StatusPill,
  type PillTone,
} from '@/components/ui/MobilePrimitives';
import {
  type DatePreset,
  type LeadRecord,
  type OrgUserRecord,
  type PayoutStatusKey,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type TeamDateFilter = 'all' | DatePreset;

const DATE_OPTIONS: { key: TeamDateFilter; label: string; mult: number }[] = [
  { key: 'all', label: 'All Time', mult: 1 },
  { key: 'today', label: 'Today', mult: 0.25 },
  { key: '7d', label: 'Last 7 Days', mult: 0.55 },
  { key: 'month', label: 'This Month', mult: 1 },
  { key: 'last_month', label: 'Last Month', mult: 0.9 },
];

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

const payoutTone = (status?: PayoutStatusKey): PillTone => {
  if (status === 'paid') return 'emerald';
  if (status === 'approved') return 'blue';
  if (status === 'requested') return 'amber';
  if (status === 'on_hold') return 'orange';
  if (status === 'rejected') return 'danger';
  return 'neutral';
};

const payoutLabel = (status?: PayoutStatusKey) => {
  if (status === 'paid') return 'Paid';
  if (status === 'approved') return 'Approved';
  if (status === 'requested') return 'Requested';
  if (status === 'on_hold') return 'On Hold';
  if (status === 'rejected') return 'Rejected';
  if (status === 'payment_waiting') return 'Sent for payment';
  return 'To be Paid';
};

export function TeamLeadProgressScreen() {
  const router = useRouter();
  const {
    liveRole,
    scopeTitle,
    reportingDescendants,
    leads: scopedLeads,
    branches: scopedBranches,
    payoutPeople: scopedPayoutPeople,
  } = useAdminScope();

  const [dateFilter, setDateFilter] = useState<TeamDateFilter>('all');
  const [branchId, setBranchId] = useState<number>(0);
  const [search, setSearch] = useState('');
  const [expandedSaIds, setExpandedSaIds] = useState<number[]>([]);
  const [inspectSa, setInspectSa] = useState<OrgUserRecord | null>(null);

  const mult = DATE_OPTIONS.find((d) => d.key === dateFilter)?.mult ?? 1;

  const saRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reportingDescendants
      .filter((sa) => {
        if (branchId && !sa.branchIds.includes(branchId)) return false;
        if (!q) return true;
        return (
          sa.name.toLowerCase().includes(q) ||
          sa.empId.toLowerCase().includes(q) ||
          sa.email.toLowerCase().includes(q)
        );
      })
      .map((sa) => {
        const saLeads = scopedLeads.filter((l) => {
          if (l.createdBy !== sa.name) return false;
          if (branchId && l.branchId !== branchId) return false;
          const ca = l.createdAt.toLowerCase();
          if (dateFilter === 'today') return ca.includes('today') || ca.includes('just now');
          return true;
        });
        const captured = saLeads.length;
        const qualified = saLeads.filter((l) => l.status !== 'Cold').length;
        const converted = saLeads.filter(
          (l) => l.status === 'Converted' || l.status === 'Confirmed',
        ).length;
        const revenue = saLeads.reduce((sum, l) => sum + (l.revenueGenerated ?? 0), 0);
        const potential = saLeads.reduce((sum, l) => sum + l.potentialRevenue, 0);
        const convRate = captured > 0 ? Math.round((converted / captured) * 100) : 0;

        const payout = scopedPayoutPeople.find((p) => p.userId === sa.userId || p.name === sa.name);
        const incentiveAmount = Math.round((payout?.amount ?? 0) * mult);
        const incentiveLeads = Math.round((payout?.qualifiedCount ?? qualified) * mult);
        const branchName =
          scopedBranches.find((b) => sa.branchIds.includes(b.id))?.name.replace('Nandi Toyota ', '') ??
          'Branch';

        return {
          sa,
          saLeads,
          branchName,
          captured,
          qualified,
          converted,
          revenue,
          potential,
          convRate,
          payout,
          incentiveAmount,
          incentiveLeads,
        };
      });
  }, [reportingDescendants, scopedLeads, scopedPayoutPeople, scopedBranches, branchId, search, dateFilter, mult]);

  const totals = useMemo(() => {
    return saRows.reduce(
      (acc, r) => ({
        captured: acc.captured + r.captured,
        converted: acc.converted + r.converted,
        revenue: acc.revenue + r.revenue,
        incentive: acc.incentive + r.incentiveAmount,
      }),
      { captured: 0, converted: 0, revenue: 0, incentive: 0 },
    );
  }, [saRows]);

  const inspectLeads: LeadRecord[] = useMemo(() => {
    if (!inspectSa) return [];
    return scopedLeads.filter((l) => l.createdBy === inspectSa.name);
  }, [inspectSa, scopedLeads]);

  const toggleExpand = (userId: number) => {
    setExpandedSaIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  if (liveRole?.systemRole !== 'Team Lead') {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Reporting Team" subtitle="Team Lead role view only" />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              SA Team Progress is available only for Team Lead accounts.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={`My SA Team (${reportingDescendants.length})`}
        subtitle={`Reporting Service Advisors · ${scopeTitle}`}
        rightAction={<StatusPill label="Read-only" tone="neutral" />}
        bottomSlot={
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {DATE_OPTIONS.map((d) => (
              <FilterChip
                key={d.key}
                label={d.label}
                active={dateFilter === d.key}
                onPress={() => setDateFilter(d.key)}
              />
            ))}
          </ScrollView>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Team Summary KPIs */}
        <View style={styles.kpiRow}>
          <KpiTile
            label="Leads Captured"
            value={totals.captured}
            hint={`${totals.converted} converted/conf.`}
            icon="layers-outline"
            tone="indigo"
          />
          <KpiTile
            label="SA Revenue"
            value={formatINR(totals.revenue)}
            hint={`Incentives: ${formatINR(totals.incentive)}`}
            icon="cash-outline"
            tone="emerald"
          />
        </View>

        <SearchField
          value={search}
          onChangeText={setSearch}
          placeholder="Search reporting SA name, emp ID, email..."
        />

        {scopedBranches.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
            <FilterChip
              label="All Branches"
              active={branchId === 0}
              onPress={() => setBranchId(0)}
            />
            {scopedBranches.map((b) => (
              <FilterChip
                key={b.id}
                label={b.name.replace('Nandi Toyota ', '')}
                active={branchId === b.id}
                onPress={() => setBranchId(branchId === b.id ? 0 : b.id)}
              />
            ))}
          </ScrollView>
        ) : null}

        <Text style={styles.sectionLabel}>
          REPORTING SERVICE ADVISORS ({saRows.length})
        </Text>

        {saRows.length === 0 ? (
          <CardSurface style={{ alignItems: 'center', paddingVertical: 26, gap: 6 }}>
            <Ionicons name="people-outline" size={24} color={FEColors.textSubtle} />
            <Text style={styles.emptyTitle}>No matching Service Advisors</Text>
            <Text style={styles.emptySub}>
              Only Service Advisors reporting to you are displayed here.
            </Text>
          </CardSurface>
        ) : (
          saRows.map((row) => {
            const expanded = expandedSaIds.includes(row.sa.userId);
            return (
              <CardSurface key={row.sa.userId} style={{ gap: 10 }}>
                <View style={styles.rowBetween}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{row.sa.name.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.nameLine}>
                      <Text style={styles.saName}>{row.sa.name}</Text>
                      <View style={styles.empBadge}>
                        <Text style={styles.empText}>{row.sa.empId}</Text>
                      </View>
                    </View>
                    <Text style={styles.saMeta}>
                      {row.branchName} · {row.sa.phone}
                    </Text>
                  </View>
                  <StatusPill
                    label={payoutLabel(row.payout?.status)}
                    tone={payoutTone(row.payout?.status)}
                  />
                </View>

                {/* Metrics Grid: Captured / Converted / Revenue / Incentive */}
                <View style={styles.metricsGrid}>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>CAPTURED</Text>
                    <Text style={styles.metricVal}>{row.captured}</Text>
                    <Text style={styles.metricHint}>{row.qualified} qualified</Text>
                  </View>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>CONVERTED</Text>
                    <Text style={[styles.metricVal, { color: FEColors.successText }]}>
                      {row.converted}
                    </Text>
                    <Text style={styles.metricHint}>{row.convRate}% rate</Text>
                  </View>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>REVENUE</Text>
                    <Text style={styles.metricVal}>{formatINR(row.revenue)}</Text>
                    <Text style={styles.metricHint}>Est {formatINR(row.potential)}</Text>
                  </View>
                  <View style={styles.metricBox}>
                    <Text style={styles.metricLabel}>INCENTIVE</Text>
                    <Text style={[styles.metricVal, { color: FEColors.primary }]}>
                      {formatINR(row.incentiveAmount)}
                    </Text>
                    <Text style={styles.metricHint}>{row.incentiveLeads} qual. leads</Text>
                  </View>
                </View>

                <View style={{ gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.metricHint}>Conversion Progress</Text>
                    <Text style={styles.metricHint}>{row.convRate}%</Text>
                  </View>
                  <ProgressBar
                    percent={row.convRate}
                    height={5}
                    color={FEColors.successStrong}
                    trackColor={FEColors.muted}
                  />
                </View>

                {/* Expandable Module Breakdown */}
                <Pressable onPress={() => toggleExpand(row.sa.userId)} style={styles.collapseBar}>
                  <Text style={styles.collapseText}>
                    Incentive & Lead Breakdown ({row.payout?.breakdown.length ?? 0} modules)
                  </Text>
                  <Ionicons
                    name={expanded ? 'chevron-up' : 'chevron-down'}
                    size={15}
                    color={FEColors.primary}
                  />
                </Pressable>

                {expanded ? (
                  <View style={styles.breakdownList}>
                    {row.payout && row.payout.breakdown.length > 0 ? (
                      row.payout.breakdown.map((b) => (
                        <View key={b.submodule} style={styles.breakdownRow}>
                          <Text style={styles.bdMod}>{b.submodule}</Text>
                          <Text style={styles.bdCount}>{b.count} qualified</Text>
                          <Text style={styles.bdAmt}>{formatINR(Math.round(b.amount * mult))}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.emptySub}>No module incentive breakdown recorded yet.</Text>
                    )}
                  </View>
                ) : null}

                <ActionButton
                  label={`Inspect SA Leads (${row.saLeads.length})`}
                  variant="outline"
                  icon="layers-outline"
                  onPress={() => setInspectSa(row.sa)}
                  style={{ paddingVertical: 8 }}
                />
              </CardSurface>
            );
          })
        )}
      </ScrollView>

      {/* SA Leads Inspector Bottom Sheet */}
      <BottomSheetModal
        visible={!!inspectSa}
        title={inspectSa ? `${inspectSa.name} — Captured Leads` : 'SA Leads'}
        subtitle={inspectSa ? `${inspectSa.empId} · Tap any lead to view details` : ''}
        onClose={() => setInspectSa(null)}
      >
        <View style={{ gap: 8, paddingBottom: 18 }}>
          {inspectLeads.length === 0 ? (
            <Text style={styles.emptySub}>No leads captured in the current filter.</Text>
          ) : (
            inspectLeads.map((lead) => (
              <Pressable
                key={lead.id}
                onPress={() => {
                  setInspectSa(null);
                  router.push({ pathname: '/superadmin/lead-details', params: { id: String(lead.id) } } as any);
                }}
                style={styles.leadSheetRow}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.saName}>
                    {lead.registrationNumber} · {lead.submodule}
                  </Text>
                  <Text style={styles.saMeta}>
                    #{lead.id} · {lead.customerName} · {lead.createdAt}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 3 }}>
                  <StatusPill
                    label={lead.status}
                    tone={lead.status === 'Converted' || lead.status === 'Confirmed' ? 'success' : 'indigo'}
                  />
                  <Text style={styles.bdAmt}>
                    {lead.revenueGenerated ? formatINR(lead.revenueGenerated) : `Est ${formatINR(lead.potentialRevenue)}`}
                  </Text>
                </View>
              </Pressable>
            ))
          )}
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: FEColors.background },
  content: { padding: FESpacing.lg, paddingBottom: 32, gap: 12 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  chipScroll: { flexGrow: 0 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: FEColors.textMuted,
    marginTop: 2,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: FEColors.primarySoftBg,
    borderWidth: 1,
    borderColor: FEColors.primarySoftBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 13, fontWeight: '800', color: FEColors.primary },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  saName: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  empBadge: {
    backgroundColor: FEColors.muted,
    borderRadius: FERadius.sm,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  empText: { fontSize: 10, fontWeight: '700', color: FEColors.textSecondary },
  saMeta: { fontSize: 11, color: FEColors.textMuted, marginTop: 1 },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metricBox: {
    width: '48.5%',
    backgroundColor: FEColors.background,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  metricLabel: { fontSize: 10, fontWeight: '700', color: FEColors.textMuted, letterSpacing: 0.4 },
  metricVal: { fontSize: 15, fontWeight: '800', color: FEColors.textPrimary },
  metricHint: { fontSize: 11, color: FEColors.textMuted },
  collapseBar: {
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
    paddingTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  collapseText: { fontSize: 12, fontWeight: '700', color: FEColors.primary },
  breakdownList: {
    backgroundColor: FEColors.background,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    padding: 8,
    gap: 6,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bdMod: { flex: 1.4, fontSize: 12, fontWeight: '600', color: FEColors.textPrimary },
  bdCount: { flex: 1, fontSize: 11, color: FEColors.textMuted, textAlign: 'center' },
  bdAmt: { flex: 0.8, fontSize: 12, fontWeight: '700', color: FEColors.primary, textAlign: 'right' },
  emptyTitle: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  emptySub: { fontSize: 12, color: FEColors.textMuted, textAlign: 'center' },
  leadSheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 10,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    backgroundColor: FEColors.background,
  },
});
