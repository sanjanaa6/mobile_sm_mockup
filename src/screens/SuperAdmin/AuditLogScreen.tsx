import {
  CardSurface,
  FilterChip,
  ScreenHeader,
  SearchField,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import { useSuperAdminStore, type AuditLogRecord } from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FESpacing } from '@/theme/feTheme';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

type CategoryFilter = 'all' | AuditLogRecord['category'];

const CATEGORY_TABS: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'All Events' },
  { key: 'payout', label: 'Payout' },
  { key: 'file', label: 'File Export' },
  { key: 'config', label: 'Config' },
  { key: 'access', label: 'Access' },
];

export function AuditLogScreen() {
  const router = useRouter();
  const store = useSuperAdminStore();
  const { capabilities } = useAdminScope();
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [search, setSearch] = useState('');

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.auditLogs.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.summary.toLowerCase().includes(q) ||
        entry.actor.toLowerCase().includes(q) ||
        entry.at.toLowerCase().includes(q)
      );
    });
  }, [store.auditLogs, category, search]);

  if (!capabilities.screens.auditLog) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Audit Log Restricted" subtitle="Access not enabled" onBack={() => router.back()} />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Audit Log is not enabled for this role.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Audit Log"
        subtitle="Immutable IST organization activity log"
        onBack={() => router.back()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <SearchField
          value={search}
          onChangeText={setSearch}
          placeholder="Search actor, summary, or timestamp..."
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {CATEGORY_TABS.map((c) => (
            <FilterChip
              key={c.key}
              label={c.label}
              active={category === c.key}
              onPress={() => setCategory(c.key)}
            />
          ))}
        </ScrollView>

        <Text style={styles.countText}>
          Showing {filteredLogs.length} of {store.auditLogs.length} events (IST)
        </Text>

        {filteredLogs.map((log) => (
          <CardSurface key={log.id} style={{ gap: 6 }}>
            <View style={styles.topRow}>
              <StatusPill label={log.category.toUpperCase()} tone="neutral" />
              <Text style={styles.timestamp}>{log.at}</Text>
            </View>
            <Text style={styles.summary}>{log.summary}</Text>
            <Text style={styles.actor}>Actor: {log.actor}</Text>
          </CardSurface>
        ))}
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
  chipRow: {
    gap: 8,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textMuted,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timestamp: {
    fontSize: 11,
    fontWeight: '600',
    color: FEColors.textMuted,
  },
  summary: {
    fontSize: 13,
    fontWeight: '600',
    color: FEColors.textPrimary,
    lineHeight: 19,
  },
  actor: {
    fontSize: 12,
    color: FEColors.textSubtle,
  },
});
