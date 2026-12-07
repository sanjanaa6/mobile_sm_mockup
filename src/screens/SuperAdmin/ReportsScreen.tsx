import {
  ActionButton,
  CardSurface,
  FilterChip,
  ScreenHeader,
  SegmentedTabs,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import {
  type DatePreset,
  type SubmoduleName,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type ReportTab = 'report' | 'payments';
type ReportDimension = 'overall' | 'user' | 'branch' | 'branch-user' | 'category';
type DateBasis = 'created' | 'qualified';

const DIMENSIONS: { key: ReportDimension; label: string }[] = [
  { key: 'overall', label: 'Overall' },
  { key: 'user', label: 'By User' },
  { key: 'branch', label: 'By Branch' },
  { key: 'branch-user', label: 'Branch × User' },
  { key: 'category', label: 'By Submodule' },
];

const DATE_PRESETS: { key: DatePreset; label: string; mult: number }[] = [
  { key: 'today', label: 'Today', mult: 0.16 },
  { key: '7d', label: 'Last 7 Days', mult: 0.42 },
  { key: 'month', label: 'This Month', mult: 1 },
  { key: 'last_month', label: 'Last Month', mult: 0.88 },
];

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

export function ReportsScreen() {
  const router = useRouter();
  const { capabilities, branches: scopedBranches, payoutPeople: scopedPayoutPeople, liveRole } = useAdminScope();
  const [tab, setTab] = useState<ReportTab>('report');
  const [dimension, setDimension] = useState<ReportDimension>('overall');
  const [datePreset, setDatePreset] = useState<DatePreset>('month');
  const [dateBasis, setDateBasis] = useState<DateBasis>('qualified');
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const mult = DATE_PRESETS.find((d) => d.key === datePreset)?.mult ?? 1;
  const basisMult = dateBasis === 'created' ? 0.94 : 1;

  const summaryTotals = useMemo(() => {
    const rawEarned = scopedPayoutPeople.reduce((acc, p) => acc + p.amount, 0);
    const earned = Math.round(rawEarned * mult * basisMult);
    const qualifiedLeads = Math.max(
      1,
      Math.round(scopedPayoutPeople.reduce((acc, p) => acc + p.qualifiedCount, 0) * mult * basisMult),
    );
    const paid = Math.round(
      scopedPayoutPeople
        .filter((p) => p.status === 'paid')
        .reduce((acc, p) => acc + p.amount, 0) *
      mult *
      basisMult,
    );
    return { earned, qualifiedLeads, paid };
  }, [scopedPayoutPeople, mult, basisMult]);

  const rows = useMemo(() => {
    if (dimension === 'overall') {
      return [
        {
          id: 'all-sa',
          title: 'Service Advisors (SA)',
          sub: `${scopedBranches.length} scoped branch(es)`,
          leads: Math.round(
            scopedPayoutPeople
              .filter((p) => p.roleType === 'SA')
              .reduce((a, p) => a + p.qualifiedCount, 0) *
            mult *
            basisMult,
          ),
          amount: Math.round(
            scopedPayoutPeople
              .filter((p) => p.roleType === 'SA')
              .reduce((a, p) => a + p.amount, 0) *
            mult *
            basisMult,
          ),
        },
        {
          id: 'all-bsa',
          title: 'Backend PICs (BSA)',
          sub: `${scopedBranches.length} scoped branch(es)`,
          leads: Math.round(
            scopedPayoutPeople
              .filter((p) => p.roleType === 'BSA')
              .reduce((a, p) => a + p.qualifiedCount, 0) *
            mult *
            basisMult,
          ),
          amount: Math.round(
            scopedPayoutPeople
              .filter((p) => p.roleType === 'BSA')
              .reduce((a, p) => a + p.amount, 0) *
            mult *
            basisMult,
          ),
        },
      ];
    }

    if (dimension === 'user') {
      return scopedPayoutPeople.map((p) => ({
        id: String(p.userId),
        title: `${p.name} (${p.empId})`,
        sub: `${p.roleType} · ${p.branchName}`,
        leads: Math.max(1, Math.round(p.qualifiedCount * mult * basisMult)),
        amount: Math.round(p.amount * mult * basisMult),
      }));
    }

    if (dimension === 'branch') {
      return scopedBranches.map((b) => {
        const people = scopedPayoutPeople.filter((p) => p.branchName === b.name);
        return {
          id: String(b.id),
          title: b.name,
          sub: `${people.length} incentive earner(s)`,
          leads: Math.round(people.reduce((a, p) => a + p.qualifiedCount, 0) * mult * basisMult),
          amount: Math.round(people.reduce((a, p) => a + p.amount, 0) * mult * basisMult),
        };
      });
    }

    if (dimension === 'branch-user') {
      return scopedPayoutPeople
        .slice()
        .sort((a, b) => a.branchName.localeCompare(b.branchName))
        .map((p) => ({
          id: `${p.branchName}-${p.userId}`,
          title: `${p.branchName} · ${p.name}`,
          sub: `${p.roleType} · ${p.status.replace('_', ' ')}`,
          leads: Math.max(1, Math.round(p.qualifiedCount * mult * basisMult)),
          amount: Math.round(p.amount * mult * basisMult),
        }));
    }

    // dimension === 'category'
    const map = new Map<SubmoduleName, { leads: number; amount: number }>();
    scopedPayoutPeople.forEach((p) => {
      p.breakdown.forEach((b) => {
        const curr = map.get(b.submodule) ?? { leads: 0, amount: 0 };
        map.set(b.submodule, {
          leads: curr.leads + b.count,
          amount: curr.amount + b.amount,
        });
      });
    });
    return Array.from(map.entries()).map(([sub, val]) => ({
      id: sub,
      title: sub,
      sub: 'Submodule incentive total',
      leads: Math.max(1, Math.round(val.leads * mult * basisMult)),
      amount: Math.round(val.amount * mult * basisMult),
    }));
  }, [dimension, scopedPayoutPeople, scopedBranches, mult, basisMult]);

  const paymentLedger = useMemo(() => {
    return scopedPayoutPeople.filter(
      (p) => p.status === 'paid' || p.status === 'payment_waiting' || p.status === 'approved',
    );
  }, [scopedPayoutPeople]);

  const triggerSimulatedExport = (kind: string) => {
    setExportMessage(`Exported ${kind} CSV snapshot (${rows.length} rows, ${dateBasis} date basis).`);
  };

  if (!capabilities.screens.incentiveReports) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Reports Restricted" subtitle="Access not enabled" onBack={() => router.back()} />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Incentive Reports is not enabled for this role.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Incentive Reports"
        subtitle="Multi-dimension breakdowns & UTR ledger"
        onBack={liveRole?.systemRole === 'Finance' ? undefined : () => router.back()}
        rightAction={
          <ActionButton
            label="Export"
            variant="outline"
            icon="download-outline"
            onPress={() => triggerSimulatedExport(tab === 'report' ? dimension : 'UTR ledger')}
            style={{ paddingVertical: 7, paddingHorizontal: 11 }}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {exportMessage ? (
          <View style={styles.banner}>
            <Ionicons name="checkmark-circle-outline" size={16} color={FEColors.successText} />
            <Text style={styles.bannerText}>{exportMessage}</Text>
            <Pressable onPress={() => setExportMessage(null)} hitSlop={8}>
              <Ionicons name="close" size={16} color={FEColors.textMuted} />
            </Pressable>
          </View>
        ) : null}

        <SegmentedTabs<ReportTab>
          value={tab}
          onChange={setTab}
          items={[
            { key: 'report', label: 'Incentive Report' },
            { key: 'payments', label: `Payments & UTR (${paymentLedger.length})` },
          ]}
        />

        {/* Summary Strip */}
        <View style={styles.kpiRow}>
          <CardSurface style={[styles.kpiCard, { borderTopWidth: 2.5, borderTopColor: FEColors.primary }]}>
            <Text style={styles.kpiLabel}>TOTAL EARNED</Text>
            <Text style={[styles.kpiValue, { color: FEColors.primaryHover }]}>{formatINR(summaryTotals.earned)}</Text>
          </CardSurface>
          <CardSurface style={[styles.kpiCard, { borderTopWidth: 2.5, borderTopColor: FEColors.infoStrong }]}>
            <Text style={styles.kpiLabel}>QUALIFIED LEADS</Text>
            <Text style={styles.kpiValue}>{summaryTotals.qualifiedLeads}</Text>
          </CardSurface>
          <CardSurface style={[styles.kpiCard, { borderTopWidth: 2.5, borderTopColor: FEColors.successStrong }]}>
            <Text style={styles.kpiLabel}>SETTLED PAID</Text>
            <Text style={[styles.kpiValue, { color: FEColors.successText }]}>{formatINR(summaryTotals.paid)}</Text>
          </CardSurface>
        </View>

        {tab === 'report' ? (
          <>
            <CardSurface style={{ gap: 10 }}>
              <Text style={styles.sectionLabel}>DIMENSION VIEW</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {DIMENSIONS.map((d) => (
                  <FilterChip
                    key={d.key}
                    label={d.label}
                    active={dimension === d.key}
                    onPress={() => setDimension(d.key)}
                  />
                ))}
              </ScrollView>

              <Text style={[styles.sectionLabel, { marginTop: 4 }]}>DATE WINDOW & BASIS</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {DATE_PRESETS.map((p) => (
                  <FilterChip
                    key={p.key}
                    label={p.label}
                    active={datePreset === p.key}
                    onPress={() => setDatePreset(p.key)}
                  />
                ))}
              </ScrollView>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <FilterChip
                  label="Qualified Date"
                  active={dateBasis === 'qualified'}
                  onPress={() => setDateBasis('qualified')}
                />
                <FilterChip
                  label="Created Date"
                  active={dateBasis === 'created'}
                  onPress={() => setDateBasis('created')}
                />
              </View>
            </CardSurface>

            {rows.map((r) => (
              <CardSurface key={r.id} style={styles.reportRow}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.rowTitle}>{r.title}</Text>
                  <Text style={styles.rowSub}>
                    {r.sub} · {r.leads} qualified leads
                  </Text>
                </View>
                <Text style={styles.rowAmount}>{formatINR(r.amount)}</Text>
              </CardSurface>
            ))}
          </>
        ) : (
          <>
            {paymentLedger.map((p) => (
              <CardSurface key={p.userId} style={{ gap: 8 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>
                      {p.name} ({p.empId})
                    </Text>
                    <Text style={styles.rowSub}>
                      {p.roleType} · {p.branchName} · Updated {p.updatedAt}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <Text style={[styles.rowAmount, { color: FEColors.successText }]}>{formatINR(p.amount)}</Text>
                    <StatusPill
                      label={p.status === 'paid' ? 'Paid' : p.status === 'payment_waiting' ? 'Payment Waiting' : 'Approved'}
                      tone={p.status === 'paid' ? 'emerald' : p.status === 'payment_waiting' ? 'indigo' : 'blue'}
                    />
                  </View>
                </View>
                <View style={styles.utrStrip}>
                  <Text style={styles.utrLabel}>UTR / Settlement Ref:</Text>
                  <Text style={styles.utrValue}>{p.utrNumber ?? 'Pending UTR assignment'}</Text>
                </View>
              </CardSurface>
            ))}
          </>
        )}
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: FERadius.md,
    backgroundColor: FEColors.successBg,
    borderWidth: 1,
    borderColor: FEColors.successBorder,
  },
  bannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.successText,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
  },
  kpiCard: {
    flex: 1,
    padding: 12,
    gap: 4,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: FEColors.textSubtle,
    letterSpacing: 0.4,
  },
  kpiValue: {
    fontSize: 15,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: FEColors.textMuted,
  },
  chipRow: {
    gap: 8,
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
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
  rowAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  utrStrip: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  utrLabel: {
    fontSize: 12,
    color: FEColors.textMuted,
  },
  utrValue: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
});
