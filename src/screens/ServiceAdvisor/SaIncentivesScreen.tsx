import {
  CardSurface,
  KpiTile,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import { useServiceAdvisorScope } from '@/hooks/useServiceAdvisorScope';
import { FEColors, FESpacing } from '@/theme/feTheme';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export function SaIncentivesScreen() {
  const {
    liveRole,
    branchShortName,
    activePlan,
    saRates,
    branchSwitches,
    myPayout,
    mobileEnabled,
    screenEnabled,
  } = useServiceAdvisorScope();

  if (!mobileEnabled || !screenEnabled.incentives) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="My Incentives" subtitle="Screen disabled by SuperAdmin" />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Mobile Incentives is disabled for {liveRole?.name ?? 'Service Advisor'}.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="My Incentives"
        subtitle={`${branchShortName} · Live Earnings & Rate Card`}
        rightAction={<StatusPill label={activePlan?.version.split(' ')[0] ?? 'v2'} tone="indigo" />}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <KpiTile
            label="Eligible Earnings"
            value={`₹${(myPayout?.amount ?? 0).toLocaleString('en-IN')}`}
            hint={`${myPayout?.qualifiedCount ?? 0} qualified leads`}
            icon="wallet-outline"
            tone="indigo"
          />
          <KpiTile
            label="Payout Status"
            value={(myPayout?.status ?? 'to_be_paid').replace(/_/g, ' ').toUpperCase()}
            hint={myPayout?.utrNumber ? `UTR: ${myPayout.utrNumber}` : myPayout?.updatedAt ?? 'Current Cycle'}
            icon="card-outline"
            tone={myPayout?.status === 'paid' || myPayout?.status === 'approved' ? 'success' : 'neutral'}
          />
        </View>

        {myPayout?.breakdown?.length ? (
          <CardSurface style={{ gap: 8 }}>
            <Text style={styles.sectionTitle}>Module Earnings Breakdown</Text>
            {myPayout.breakdown.map((b) => (
              <View key={b.submodule} style={styles.kvRow}>
                <Text style={styles.kvKey}>
                  {b.submodule} ({b.count} lead{b.count === 1 ? '' : 's'})
                </Text>
                <Text style={styles.kvVal}>₹{b.amount.toLocaleString('en-IN')}</Text>
              </View>
            ))}
          </CardSurface>
        ) : null}

        <CardSurface style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>
            Active SA Rate Card ({activePlan?.version ?? 'Current'})
          </Text>
          <Text style={styles.sectionSub}>
            Rates controlled live by SuperAdmin Configuration.
          </Text>
          {saRates.map((r) => (
            <View key={r.submodule} style={styles.kvRow}>
              <Text style={styles.kvKey}>{r.submodule}</Text>
              <StatusPill label={`₹${r.amount} / lead`} tone="indigo" />
            </View>
          ))}
        </CardSurface>

        <CardSurface style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>{branchShortName} Incentive Switches</Text>
          {branchSwitches.map((sw) => (
            <View key={sw.id} style={styles.kvRow}>
              <Text style={styles.kvKey}>{sw.submodule}</Text>
              <StatusPill
                label={sw.enabled ? 'Enabled' : 'Paused'}
                tone={sw.enabled ? 'success' : 'danger'}
              />
            </View>
          ))}
        </CardSurface>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: FEColors.background },
  content: { padding: FESpacing.lg, gap: 12, paddingBottom: 32 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  sectionSub: { fontSize: 11, color: FEColors.textMuted },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  kvKey: { fontSize: 13, fontWeight: '600', color: FEColors.textSecondary },
  kvVal: { fontSize: 13, fontWeight: '700', color: FEColors.textPrimary },
});
