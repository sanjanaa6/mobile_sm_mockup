import { useMobileMockStore, type MobilePayoutStatus } from '@/data/mobileMockStore';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

const formatINR = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

const PAYOUT_STATUS_COLORS: Record<MobilePayoutStatus, { bg: string; text: string }> = {
  'To be Paid': { bg: '#E2E8F0', text: '#334155' },
  'Waiting for approval': { bg: '#FEF3C7', text: '#92400E' },
  Approved: { bg: '#E0F2FE', text: '#0369A1' },
  'On hold': { bg: '#FFEDD5', text: '#C2410C' },
  Rejected: { bg: '#FFE4E6', text: '#BE123C' },
  Paid: { bg: '#D1FAE5', text: '#047857' },
};

export function ServiceAdvisorEarningsScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const snap = useMobileMockStore();

  const uid = user?.userId ?? 21;
  const mySaStats = snap.saTeam.find((s) => s.userId === uid) ?? snap.saTeam[0];
  const myPayout = snap.payouts.find((p) => p.userId === uid) ?? snap.payouts[0];
  const badgeStyle = PAYOUT_STATUS_COLORS[myPayout?.status ?? 'To be Paid'];

  const activeRates = snap.moduleRates.filter((m) => m.enabled);
  const myLeadCount = snap.leads.filter((l) => l.createdById === uid).length;

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={[styles.heroCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.heroLabel, { color: colors.text.secondary }]}>MY ACCUMULATED INCENTIVES</Text>
          <View style={[styles.pill, { backgroundColor: badgeStyle.bg }]}>
            <Text style={[styles.pillText, { color: badgeStyle.text }]}>
              {myPayout?.status === 'To be Paid' ? 'Yet to Pay' : (myPayout?.status ?? 'Yet to Pay')}
            </Text>
          </View>
        </View>
        <Text style={[styles.heroValue, { color: colors.text.primary }]}>
          {formatINR(mySaStats?.incentiveAccrued ?? myPayout?.totalIncentive ?? 0)}
        </Text>
        <Text style={[styles.heroSub, { color: colors.text.secondary }]}>
          Earned immediately on Qualified leads · {mySaStats?.qualifiedLeads ?? 0} qualified · {mySaStats?.convertedLeads ?? 0} converted · {myLeadCount} session leads
        </Text>
      </View>

      {myPayout?.decisionNote ? (
        <View style={[styles.noteAlert, { backgroundColor: '#FFF7ED', borderColor: '#FDBA74' }]}>
          <Text style={styles.noteAlertTitle}>Finance / Approval Note</Text>
          <Text style={styles.noteAlertBody}>{myPayout.decisionNote}</Text>
        </View>
      ) : null}

      <View style={styles.kpiRow}>
        <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>GENERATED</Text>
          <Text style={[styles.kpiValue, { color: colors.text.primary }]}>
            {mySaStats?.generatedLeads ?? 0}
          </Text>
        </View>
        <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>QUALIFIED</Text>
          <Text style={[styles.kpiValue, { color: '#4F46E5' }]}>
            {mySaStats?.qualifiedLeads ?? 0}
          </Text>
        </View>
        <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>REVENUE GEN</Text>
          <Text style={[styles.kpiValue, { color: '#059669' }]}>
            {formatINR(mySaStats?.generatedRevenue ?? 0)}
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
        Module Incentive Breakdown
      </Text>
      {myPayout?.modulesBreakdown.map((mb) => {
        const rateCfg = activeRates.find((r) => r.name === mb.name);
        return (
          <View
            key={mb.name}
            style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
          >
            <View style={styles.rowBetween}>
              <View>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{mb.name}</Text>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                  {formatINR(rateCfg?.rate ?? 300)} per qualified lead · {mb.count} eligible in batch
                </Text>
              </View>
              <Text style={[styles.amountText, { color: colors.brand.primary }]}>
                {formatINR(mb.amount)}
              </Text>
            </View>
          </View>
        );
      })}

      <Text style={[styles.sectionTitle, { color: colors.text.primary, marginTop: Spacing.md }]}>
        Active Rate Card (SuperAdmin Configured)
      </Text>
      <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
        <View style={styles.rateGrid}>
          {activeRates.map((r) => (
            <View
              key={r.name}
              style={[styles.rateChip, { backgroundColor: colors.background.tertiary }]}
            >
              <Text style={[styles.rateMod, { color: colors.text.primary }]}>{r.name}</Text>
              <Text style={[styles.rateVal, { color: colors.brand.primary }]}>{formatINR(r.rate)}</Text>
            </View>
          ))}
        </View>
      </View>

      {myPayout ? (
        <>
          <Text style={[styles.sectionTitle, { color: colors.text.primary, marginTop: Spacing.md }]}>
            My Payout Statement
          </Text>
          <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <View style={styles.rowBetween}>
              <View>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                  {myPayout.name} ({myPayout.empId})
                </Text>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                  {myPayout.branchName} · {myPayout.qualifiedLeads} qualified leads
                  {myPayout.utrNumber ? ` · UTR ${myPayout.utrNumber}` : ' · Settlement pending'}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Text style={[styles.amountText, { color: colors.text.primary }]}>
                  {formatINR(myPayout.totalIncentive)}
                </Text>
                <View style={[styles.pill, { backgroundColor: badgeStyle.bg }]}>
                  <Text style={[styles.pillText, { color: badgeStyle.text }]}>
                    {myPayout.status === 'To be Paid' ? 'Yet to Pay' : myPayout.status}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  heroCard: { borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  heroValue: { fontSize: 28, fontWeight: '800', marginTop: 6 },
  heroSub: { fontSize: 12, marginTop: 4 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 11, fontWeight: '700' },
  noteAlert: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  noteAlertTitle: { fontSize: 11, fontWeight: '700', color: '#9A3412' },
  noteAlertBody: { fontSize: 12, color: '#C2410C', marginTop: 2 },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  kpiBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  kpiLabel: { fontSize: 10, fontWeight: '700' },
  kpiValue: { fontSize: 15, fontWeight: '800', marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: Spacing.sm },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  amountText: { fontSize: 15, fontWeight: '800' },
  rateGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  rateChip: {
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rateMod: { fontSize: 12, fontWeight: '600' },
  rateVal: { fontSize: 12, fontWeight: '800' },
});
