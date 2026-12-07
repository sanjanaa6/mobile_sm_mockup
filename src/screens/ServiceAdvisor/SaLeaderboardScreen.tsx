import {
  CardSurface,
  ScreenHeader,
  SegmentedTabs,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import { useServiceAdvisorScope } from '@/hooks/useServiceAdvisorScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type PeriodKey = 'daily' | 'weekly' | 'monthly';

interface LeaderboardRow {
  name: string;
  empId: string;
  isMe: boolean;
  leadsCreated: number;
  leadsQualified: number;
  leadsConfirmed: number;
  estRevenue: number;
  actualRevenue: number;
  rank: number;
}

const formatCompactINR = (amount: number) => {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
};

export function SaLeaderboardScreen() {
  const {
    store,
    liveUser,
    liveRole,
    branchShortName,
    branchLeads,
    branchAdvisors,
    mobileEnabled,
    screenEnabled,
  } = useServiceAdvisorScope();

  const [period, setPeriod] = useState<PeriodKey>('monthly');
  const [expandedName, setExpandedName] = useState<string | null>(null);

  const rankings: LeaderboardRow[] = useMemo(() => {
    const scale = period === 'daily' ? 0.25 : period === 'weekly' ? 0.55 : 1;
    const namesMap = new Map<string, { empId: string; isMe: boolean; created: number; qual: number; conf: number; est: number; actual: number }>();

    // Seed branch peers from payoutPeople + onboarded Service Advisors
    branchAdvisors.forEach((sa) => {
      namesMap.set(sa.name, {
        empId: sa.empId,
        isMe: sa.email.toLowerCase() === (liveUser?.email.toLowerCase() ?? ''),
        created: 0,
        qual: 0,
        conf: 0,
        est: 0,
        actual: 0,
      });
    });
    store.payoutPeople
      .filter((p) => p.roleType === 'SA' && p.branchName.includes(branchShortName))
      .forEach((p, idx) => {
        const cur = namesMap.get(p.name) ?? {
          empId: p.empId,
          isMe: p.name === liveUser?.name,
          created: Math.max(1, Math.round(p.qualifiedCount * scale)),
          qual: Math.max(1, Math.round(p.qualifiedCount * scale)),
          conf: Math.max(1, Math.round(p.qualifiedCount * 0.5 * scale)),
          est: Math.round((42000 - idx * 5000) * scale),
          actual: Math.round((28000 - idx * 3500) * scale),
        };
        namesMap.set(p.name, cur);
      });

    // Fold live leads created in store
    branchLeads.forEach((l) => {
      if (l.createdByRole !== 'SA') return;
      const cur = namesMap.get(l.createdBy) ?? {
        empId: 'NT-SA',
        isMe: l.createdBy === liveUser?.name,
        created: 0,
        qual: 0,
        conf: 0,
        est: 0,
        actual: 0,
      };
      cur.created += 1;
      if (l.status === 'Qualified') cur.qual += 1;
      if (l.status === 'Confirmed' || l.status === 'Converted') {
        cur.conf += 1;
        cur.actual += l.revenueGenerated ?? l.potentialRevenue;
      }
      cur.est += l.potentialRevenue;
      namesMap.set(l.createdBy, cur);
    });

    const sorted = Array.from(namesMap.entries())
      .map(([name, val]) => ({
        name,
        empId: val.empId,
        isMe: val.isMe,
        leadsCreated: val.created,
        leadsQualified: val.qual,
        leadsConfirmed: val.conf,
        estRevenue: val.est,
        actualRevenue: val.actual,
      }))
      .sort((a, b) => b.actualRevenue - a.actualRevenue || b.leadsCreated - a.leadsCreated);

    return sorted.map((row, idx) => ({ ...row, rank: idx + 1 }));
  }, [period, branchAdvisors, store.payoutPeople, branchShortName, branchLeads, liveUser]);

  const myRow = rankings.find((r) => r.isMe) ?? rankings[0];

  if (!mobileEnabled || !screenEnabled.leaderboard) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Leaderboard" subtitle="Screen disabled by SuperAdmin" />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Leaderboard is disabled for {liveRole?.name ?? 'Service Advisor'}.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Branch Leaderboard"
        subtitle={`${branchShortName} · Service Advisor Rankings`}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SegmentedTabs<PeriodKey>
          value={period}
          onChange={setPeriod}
          items={[
            { key: 'daily', label: 'Daily' },
            { key: 'weekly', label: 'Weekly' },
            { key: 'monthly', label: 'Monthly' },
          ]}
        />

        {myRow ? (
          <View style={styles.heroCard}>
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroLabel}>Your Rank</Text>
                <Text style={styles.heroRank}>#{myRow.rank}</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.heroName}>{myRow.name}</Text>
                <Text style={styles.heroRev}>{formatCompactINR(myRow.actualRevenue)}</Text>
                <Text style={styles.heroLabel}>actual revenue</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.heroLabel}>Est. Pipeline</Text>
                <Text style={styles.heroEst}>{formatCompactINR(myRow.estRevenue)}</Text>
              </View>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroFooter}>
              {[
                { label: 'Created', value: myRow.leadsCreated },
                { label: 'Qualified', value: myRow.leadsQualified },
                { label: 'Confirmed', value: myRow.leadsConfirmed },
              ].map((stat) => (
                <View key={stat.label} style={{ alignItems: 'center' }}>
                  <Text style={styles.heroStatVal}>{stat.value}</Text>
                  <Text style={styles.heroLabel}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {rankings.map((item) => {
          const expanded = expandedName === item.name;
          return (
            <Pressable
              key={item.name}
              onPress={() => setExpandedName(expanded ? null : item.name)}
            >
              <CardSurface
                style={[
                  { gap: 10 },
                  item.isMe && { borderColor: FEColors.primary, backgroundColor: FEColors.primarySoftBg },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={styles.rankBadge}>
                    <Text style={styles.rankText}>#{item.rank}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.rowName}>{item.name}</Text>
                      {item.isMe ? <StatusPill label="You" tone="indigo" /> : null}
                    </View>
                    <Text style={styles.rowMeta}>
                      {item.empId} · {item.leadsCreated} lead{item.leadsCreated === 1 ? '' : 's'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.rowRev}>{formatCompactINR(item.actualRevenue)}</Text>
                    <Ionicons
                      name={expanded ? 'chevron-up' : 'chevron-down'}
                      size={15}
                      color={FEColors.textSubtle}
                    />
                  </View>
                </View>

                {expanded ? (
                  <View style={styles.expandGrid}>
                    <View style={styles.expandBox}>
                      <Text style={styles.expandLabel}>Created</Text>
                      <Text style={styles.expandVal}>{item.leadsCreated}</Text>
                    </View>
                    <View style={styles.expandBox}>
                      <Text style={styles.expandLabel}>Qualified</Text>
                      <Text style={styles.expandVal}>{item.leadsQualified}</Text>
                    </View>
                    <View style={styles.expandBox}>
                      <Text style={styles.expandLabel}>Confirmed</Text>
                      <Text style={styles.expandVal}>{item.leadsConfirmed}</Text>
                    </View>
                  </View>
                ) : null}
              </CardSurface>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: FEColors.background },
  content: { padding: FESpacing.lg, gap: 12, paddingBottom: 32 },
  heroCard: {
    backgroundColor: FEColors.primary,
    borderRadius: FERadius.lg,
    padding: 16,
    gap: 12,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  heroLabel: { fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
  heroRank: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  heroName: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  heroRev: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', marginTop: 2 },
  heroEst: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  heroDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  heroFooter: { flexDirection: 'row', justifyContent: 'space-around' },
  heroStatVal: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rankBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { fontSize: 12, fontWeight: '800', color: FEColors.textPrimary },
  rowName: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  rowMeta: { fontSize: 11, color: FEColors.textMuted },
  rowRev: { fontSize: 14, fontWeight: '800', color: FEColors.primary },
  expandGrid: { flexDirection: 'row', gap: 8, paddingTop: 6 },
  expandBox: {
    flex: 1,
    backgroundColor: FEColors.surface,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    padding: 8,
    alignItems: 'center',
  },
  expandLabel: { fontSize: 10, fontWeight: '700', color: FEColors.textMuted },
  expandVal: { fontSize: 14, fontWeight: '800', color: FEColors.textPrimary },
});
