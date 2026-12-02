import { ThemedText } from '@/components/Layout/ThemedText';
import { ThemedView } from '@/components/Layout/ThemedView';
import { LeaderboardEntry, Period, useLeaderboard } from '@/features/leaderboard';
import { useAppTheme } from '@/styles';
import { Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTabletContentStyle } from '@/hooks/useResponsive';

// ─── constants ───────────────────────────────────────────────────────────────

const PERIODS: { label: string; value: Period }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Weekly', value: 'weekly' },
  { label: 'Monthly', value: 'monthly' },
];

const RANK_BADGE_COLORS: Record<number, { bg: string; border: string; text: string }> = {
  1: { bg: '#FEF9C3', border: '#FDE047', text: '#713F12' },
  2: { bg: '#F3F4F6', border: '#D1D5DB', text: '#374151' },
  3: { bg: '#FEF3E2', border: '#FDBA74', text: '#7C2D12' },
};

// ─── helpers ─────────────────────────────────────────────────────────────────

function formatRevenue(amount: number): string {
  if (amount === 0) return '₹0';
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

// ─── sub-components ──────────────────────────────────────────────────────────

function RankCircle({ rank }: { rank: number }) {
  const rankEmoji = rank === 1 ? '🏆' : rank === 2 ? '🥈' : '🥉';
  const colors = RANK_BADGE_COLORS[rank];

  if (colors) {
    return (
      <View
        style={[
          styles.rankCircle,
          { backgroundColor: colors.bg, borderColor: colors.border },
        ]}
      >
        <Text style={styles.rankEmoji}>{rankEmoji}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.rankCircle, styles.rankCircleDefault]}>
      <Text style={[styles.rankCircleText, { color: '#6B7280' }]}>{rank}</Text>
    </View>
  );
}

function StatCard({
  label,
  value,
  valueColor,
  colors,
}: {
  label: string;
  value: string | number;
  valueColor?: string;
  colors: ReturnType<typeof useAppTheme>['colors'];
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: colors.background.secondary, borderColor: colors.border.light }]}>
      <ThemedText style={[styles.statCardLabel, { color: colors.text.tertiary }]}>
        {label}
      </ThemedText>
      <ThemedText style={[styles.statCardValue, { color: valueColor ?? colors.text.primary }]}>
        {value}
      </ThemedText>
    </View>
  );
}

function MyStatsCard({
  entry,
  colors,
}: {
  entry: LeaderboardEntry;
  colors: ReturnType<typeof useAppTheme>['colors'];
}) {
  const brand = colors.brand?.primary ?? '#0a7ea4';
  const brandDark = colors.brand?.primaryDark ?? '#096e87';
  return (
    <View style={[styles.myStatsCard, { backgroundColor: brand, borderColor: brandDark }]}>
      <View style={styles.myStatsHeader}>
        <View style={styles.myStatsRankBlock}>
          <ThemedText style={styles.myStatsSmallLabel}>Your Rank</ThemedText>
          <ThemedText style={styles.myStatsRankValue}>#{entry.rank}</ThemedText>
        </View>
        <View style={styles.myStatsCenter}>
          <ThemedText style={styles.myStatsName} numberOfLines={1}>
            {entry.name}
          </ThemedText>
          <ThemedText style={styles.myStatsRevenue}>
            {formatRevenue(entry.actual_revenue)}
          </ThemedText>
          <ThemedText style={styles.myStatsSmallLabel}>actual revenue</ThemedText>
        </View>
        <View style={styles.myStatsRankBlock}>
          <ThemedText style={styles.myStatsSmallLabel}>Est.</ThemedText>
          <ThemedText style={styles.myStatsRankValue}>
            {formatRevenue(entry.estimated_revenue)}
          </ThemedText>
        </View>
      </View>
      <View style={[styles.myStatsDivider, { backgroundColor: 'rgba(255,255,255,0.25)' }]} />
      <View style={styles.myStatsFooter}>
        {[
          { label: 'Created', value: entry.leads_created },
          { label: 'SA Opened', value: entry.leads_opened },
          { label: 'Qualified', value: entry.leads_qualified },
          { label: 'Confirmed', value: entry.leads_confirmed },
        ].map((s) => (
          <View key={s.label} style={styles.myStatsStat}>
            <ThemedText style={styles.myStatsStatValue}>{s.value}</ThemedText>
            <ThemedText style={styles.myStatsSmallLabel}>{s.label}</ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

function EntryRow({
  item,
  isExpanded,
  onToggle,
  colors,
}: {
  item: LeaderboardEntry;
  isExpanded: boolean;
  onToggle: () => void;
  colors: ReturnType<typeof useAppTheme>['colors'];
}) {
  const brand = colors.brand?.primary ?? '#0a7ea4';
  const rowBg = item.is_me
    ? { backgroundColor: brand + '12', borderColor: brand + '50' }
    : { backgroundColor: colors.background.card, borderColor: colors.border.light };

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [
        styles.entryRow,
        rowBg,
        pressed && { opacity: 0.82 },
      ]}
    >
      {/* Main row */}
      <View style={styles.entryMain}>
        <RankCircle rank={item.rank} />

        {/* Name + You badge */}
        <View style={styles.entryNameBlock}>
          <View style={styles.entryNameRow}>
            <ThemedText
              style={[
                styles.entryName,
                { color: item.is_me ? brand : colors.text.primary },
              ]}
              numberOfLines={1}
            >
              {item.name}
            </ThemedText>
            {item.is_me && (
              <View style={[styles.youBadge, { backgroundColor: brand }]}>
                <Text style={styles.youBadgeText}>You</Text>
              </View>
            )}
          </View>
        </View>

        {/* Revenue + chevron */}
        <View style={styles.entryRight}>
          <ThemedText style={[styles.entryRevenue, { color: brand }]}>
            {formatRevenue(item.actual_revenue)}
          </ThemedText>
          <ThemedText style={[styles.entryRevenueLabel, { color: colors.text.tertiary }]}>
            Revenue
          </ThemedText>
        </View>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={colors.text.tertiary}
          style={{ marginLeft: Spacing.xs }}
        />
      </View>

      {/* Expanded details */}
      {isExpanded && (
        <View style={[styles.entryExpanded, { borderTopColor: colors.border.light, backgroundColor: colors.background.secondary + 'CC' }]}>
          <View style={styles.statGrid}>
            <StatCard label="Leads Created" value={item.leads_created} colors={colors} />
            <StatCard label="SA Opened" value={item.leads_opened} colors={colors} />
            <StatCard label="Qualified" value={item.leads_qualified} colors={colors} />
            <StatCard label="Confirmed" value={item.leads_confirmed} colors={colors} />
            <StatCard
              label="Est. Revenue"
              value={formatRevenue(item.estimated_revenue)}
              valueColor={colors.semantic?.success ?? '#10B981'}
              colors={colors}
            />
          </View>
        </View>
      )}
    </Pressable>
  );
}

// ─── screen ──────────────────────────────────────────────────────────────────

export function LeaderboardScreen() {
  const tabletContentStyle = useTabletContentStyle();
  const { colors } = useAppTheme();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('weekly');
  const [expandedUserId, setExpandedUserId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch, isRefetching } = useLeaderboard(selectedPeriod);

  const myEntry = data?.data.leaderboard.find((e) => e.is_me) ?? null;
  const entries = data?.data.leaderboard ?? [];

  const handleToggle = useCallback((userId: number) => {
    setExpandedUserId((prev) => (prev === userId ? null : userId));
  }, []);

  const handlePeriodChange = useCallback((period: Period) => {
    setSelectedPeriod(period);
    setExpandedUserId(null);
  }, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<LeaderboardEntry>) => (
      <EntryRow
        item={item}
        isExpanded={expandedUserId === item.user_id}
        onToggle={() => handleToggle(item.user_id)}
        colors={colors}
      />
    ),
    [expandedUserId, handleToggle, colors],
  );

  const keyExtractor = useCallback((item: LeaderboardEntry) => String(item.user_id), []);

  // Filter pills rendered as list header so they scroll with the list
  const listHeader = (
    <>
      {/* Period filter pills */}
      <View style={styles.filterRow}>
        {PERIODS.map((p) => {
          const active = p.value === selectedPeriod;
          const brand = colors.brand?.primary ?? '#0a7ea4';
          return (
            <TouchableOpacity
              key={p.value}
              onPress={() => handlePeriodChange(p.value)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? brand : colors.background.secondary,
                  borderColor: active ? brand : colors.border.default,
                },
              ]}
            >
              <Text style={[styles.filterPillText, { color: active ? '#fff' : colors.text.secondary }]}>
                {p.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* My Stats banner */}
      {!isLoading && myEntry && <MyStatsCard entry={myEntry} colors={colors} />}
    </>
  );

  const listEmpty = isLoading ? (
    <View style={styles.centeredState}>
      <ActivityIndicator size="large" color={colors.brand?.primary ?? '#0a7ea4'} />
    </View>
  ) : isError ? (
    <View style={styles.centeredState}>
      <Ionicons name="cloud-offline-outline" size={48} color={colors.border.medium} />
      <ThemedText style={[styles.stateText, { color: colors.text.secondary }]}>
        Failed to load leaderboard
      </ThemedText>
      <TouchableOpacity
        onPress={() => refetch()}
        style={[styles.retryButton, { backgroundColor: colors.brand?.primary ?? '#0a7ea4' }]}
      >
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  ) : (
    <View style={styles.centeredState}>
      <Ionicons name="trophy-outline" size={48} color={colors.border.medium} />
      <ThemedText style={[styles.stateText, { color: colors.text.secondary }]}>
        No data for this period
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      {/* Header — same pattern as DashboardHeader / ProfileScreen */}
      <SafeAreaView style={[styles.headerSafeArea, { backgroundColor: colors.header.background }]} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomWidth: 1, borderBottomColor: colors.border.light }]}>
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>Leaderboard</Text>
        </View>
      </SafeAreaView>

      <FlatList
        data={isLoading ? [] : entries}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={[styles.listContent, tabletContentStyle]}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.brand?.primary ?? '#0a7ea4'}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </ThemedView>
  );
}

// ─── styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  // Header
  headerSafeArea: {},
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    height: 48,
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },

  listContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
    flexGrow: 1,
  },

  // Filter pills
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterPill: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterPillText: {
    fontSize: 13,
    fontWeight: '600',
  },

  // My Stats card
  myStatsCard: {
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
  },
  myStatsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  myStatsRankBlock: {
    alignItems: 'center',
    minWidth: 60,
  },
  myStatsSmallLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    marginBottom: 2,
  },
  myStatsRankValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
  },
  myStatsCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  myStatsName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
    textAlign: 'center',
  },
  myStatsRevenue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },
  myStatsDivider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  myStatsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  myStatsStat: {
    alignItems: 'center',
  },
  myStatsStatValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },

  // Entry row
  entryRow: {
    borderRadius: 10,
    marginBottom: Spacing.xs + 2,
    borderWidth: 1,
    overflow: 'hidden',
  },
  entryMain: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm + 2,
  },
  rankCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rankCircleDefault: {
    backgroundColor: '#F3F4F6',
    borderColor: '#E5E7EB',
  },
  rankEmoji: {
    fontSize: 18,
  },
  rankCircleText: {
    fontSize: 14,
    fontWeight: '700',
  },
  entryNameBlock: {
    flex: 1,
    paddingHorizontal: Spacing.sm,
  },
  entryNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  entryName: {
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },
  youBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  youBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#fff',
  },
  entryRight: {
    alignItems: 'flex-end',
  },
  entryRevenue: {
    fontSize: 15,
    fontWeight: '700',
  },
  entryRevenueLabel: {
    fontSize: 11,
    marginTop: 1,
  },

  // Expanded details
  entryExpanded: {
    borderTopWidth: 1,
    padding: Spacing.sm,
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs + 2,
  },
  statCard: {
    flex: 1,
    minWidth: '46%',
    borderRadius: 8,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  statCardLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginBottom: 3,
  },
  statCardValue: {
    fontSize: 16,
    fontWeight: '700',
  },

  // States
  centeredState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.xl * 2,
    gap: Spacing.md,
  },
  stateText: {
    fontSize: 15,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});
