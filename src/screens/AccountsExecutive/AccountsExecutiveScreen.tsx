import {
  settleMobilePayouts,
  submitMobilePayoutsForApproval,
  useMobileMockStore,
  type MobilePayoutStatus,
} from '@/data/mobileMockStore';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type AeSubTab = 'dashboard' | 'users' | 'settlements' | 'reports';

const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const STATUS_BADGE: Record<MobilePayoutStatus, { bg: string; text: string }> = {
  'To be Paid': { bg: '#F1F5F9', text: '#334155' },
  'Waiting for approval': { bg: '#FFFBEB', text: '#92400E' },
  Approved: { bg: '#EFF6FF', text: '#1D4ED8' },
  'On hold': { bg: '#FFF7ED', text: '#C2410C' },
  Rejected: { bg: '#FFF1F2', text: '#BE123C' },
  Paid: { bg: '#ECFDF5', text: '#047857' },
};

export function AccountsExecutiveScreen({ initialTab }: { initialTab?: AeSubTab }) {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const snap = useMobileMockStore();

  const [subTab, setSubTab] = useState<AeSubTab>(initialTab ?? 'dashboard');
  const [statusFilter, setStatusFilter] = useState<MobilePayoutStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [selectedToSubmit, setSelectedToSubmit] = useState<Set<number>>(new Set());
  const [selectedToSettle, setSelectedToSettle] = useState<Set<number>>(new Set());
  const [utrModalOpen, setUtrModalOpen] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [utrNote, setUtrNote] = useState('');

  const summary = useMemo(() => {
    const by = (s: MobilePayoutStatus) =>
      snap.payouts.filter((p) => p.status === s).reduce((acc, p) => acc + p.totalIncentive, 0);
    return {
      toBePaid: by('To be Paid'),
      waiting: by('Waiting for approval'),
      approved: by('Approved'),
      paid: by('Paid'),
      toBePaidCount: snap.payouts.filter((p) => p.status === 'To be Paid').length,
      approvedCount: snap.payouts.filter((p) => p.status === 'Approved').length,
    };
  }, [snap.payouts]);

  const filteredPayouts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snap.payouts.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.empId} ${p.branchName} ${p.status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snap.payouts, statusFilter, search]);

  const approvedRows = snap.payouts.filter((p) => p.status === 'Approved');
  const paidRows = snap.payouts.filter((p) => p.status === 'Paid');

  const toggleSubmitRow = (id: number) => {
    setSelectedToSubmit((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSettleRow = (id: number) => {
    setSelectedToSettle((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSubmitSelected = () => {
    const ids = Array.from(selectedToSubmit);
    if (!ids.length) return;
    submitMobilePayoutsForApproval(ids);
    setSelectedToSubmit(new Set());
  };

  const handleConfirmSettle = () => {
    const ids = Array.from(selectedToSettle);
    if (!ids.length) return;
    settleMobilePayouts(ids, utrNumber, utrNote);
    setSelectedToSettle(new Set());
    setUtrNumber('');
    setUtrNote('');
    setUtrModalOpen(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>Incentive Operations</Text>
          <Text style={[styles.headerSub, { color: colors.text.secondary }]}>
            Accounts Executive ({user?.displayName}) · {user?.branchName}
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.subTabBar, { backgroundColor: colors.background.card, borderBottomColor: colors.border.light }]}
      >
        {(
          [
            { key: 'dashboard', label: 'Dashboard' },
            { key: 'users', label: 'SA/BSA Users' },
            { key: 'settlements', label: `UTR & Settle (${approvedRows.length})` },
            { key: 'reports', label: 'Reports & Rates' },
          ] as Array<{ key: AeSubTab; label: string }>
        ).map((t) => {
          const active = subTab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setSubTab(t.key)}
              style={[
                styles.subTab,
                active && { borderBottomWidth: 2, borderBottomColor: colors.brand.primary },
              ]}
            >
              <Text style={[styles.subTabText, { color: active ? colors.text.primary : colors.text.secondary }]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {subTab === 'dashboard' && (
          <>
            <View style={styles.kpiGrid}>
              <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>YET TO PAY</Text>
                <Text style={[styles.kpiValue, { color: colors.text.primary }]}>{formatINR(summary.toBePaid)}</Text>
                <Text style={[styles.kpiSub, { color: colors.text.tertiary }]}>{summary.toBePaidCount} ready to submit</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>WAITING APPROVAL</Text>
                <Text style={[styles.kpiValue, { color: '#D97706' }]}>{formatINR(summary.waiting)}</Text>
                <Text style={[styles.kpiSub, { color: colors.text.tertiary }]}>SuperAdmin review</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>READY TO SETTLE</Text>
                <Text style={[styles.kpiValue, { color: '#1D4ED8' }]}>{formatINR(summary.approved)}</Text>
                <Text style={[styles.kpiSub, { color: colors.text.tertiary }]}>{summary.approvedCount} approved</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>SETTLED (PAID)</Text>
                <Text style={[styles.kpiValue, { color: '#059669' }]}>{formatINR(summary.paid)}</Text>
                <Text style={[styles.kpiSub, { color: colors.text.tertiary }]}>UTR confirmed</Text>
              </View>
            </View>

            <View style={styles.actionRow}>
              <Pressable
                onPress={() => setSubTab('users')}
                style={[styles.btnSolid, { backgroundColor: colors.brand.primary }]}
              >
                <Text style={styles.btnSolidText}>Submit Yet to Pay ({summary.toBePaidCount})</Text>
              </Pressable>
              <Pressable
                onPress={() => setSubTab('settlements')}
                style={[styles.btnOutline, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <Text style={[styles.btnOutlineText, { color: colors.text.primary }]}>
                  Settle Approved ({summary.approvedCount})
                </Text>
              </Pressable>
            </View>
          </>
        )}

        {subTab === 'users' && (
          <>
            <View style={[styles.searchBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Ionicons name="search" size={16} color={colors.text.tertiary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search SA/BSA, branch, Emp ID..."
                placeholderTextColor={colors.text.tertiary}
                style={[styles.searchInput, { color: colors.text.primary }]}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {(['All', 'To be Paid', 'Waiting for approval', 'Approved', 'On hold', 'Paid'] as const).map((st) => {
                const active = statusFilter === st;
                return (
                  <Pressable
                    key={st}
                    onPress={() => setStatusFilter(st)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.brand.primary : colors.background.card,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                      {st === 'To be Paid' ? 'Yet to Pay' : st}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {selectedToSubmit.size > 0 && (
              <View style={[styles.selectionBar, { backgroundColor: colors.background.card, borderColor: colors.border.medium }]}>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                  {selectedToSubmit.size} Yet-to-Pay selected
                </Text>
                <Pressable
                  onPress={handleSubmitSelected}
                  style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
                >
                  <Text style={styles.smallBtnText}>Submit for Approval</Text>
                </Pressable>
              </View>
            )}

            {filteredPayouts.map((p) => {
              const badge = STATUS_BADGE[p.status];
              const canSelect = p.status === 'To be Paid';
              const checked = selectedToSubmit.has(p.userId);
              return (
                <View
                  key={p.userId}
                  style={[styles.card, { backgroundColor: colors.background.card, borderColor: checked ? colors.brand.primary : colors.border.light }]}
                >
                  <View style={styles.rowBetween}>
                    <Pressable
                      disabled={!canSelect}
                      onPress={() => toggleSubmitRow(p.userId)}
                      style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}
                    >
                      {canSelect && (
                        <Ionicons
                          name={checked ? 'checkbox' : 'square-outline'}
                          size={20}
                          color={checked ? colors.brand.primary : colors.text.tertiary}
                        />
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                          {p.name} ({p.roleType})
                        </Text>
                        <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                          {p.branchName} · {p.qualifiedLeads} qualified leads
                        </Text>
                      </View>
                    </Pressable>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <Text style={[styles.amountText, { color: colors.text.primary }]}>
                        {formatINR(p.totalIncentive)}
                      </Text>
                      <View style={[styles.pill, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.pillText, { color: badge.text }]}>
                          {p.status === 'To be Paid' ? 'Yet to Pay' : p.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}
          </>
        )}

        {subTab === 'settlements' && (
          <>
            {selectedToSettle.size > 0 && (
              <View style={[styles.selectionBar, { backgroundColor: colors.background.card, borderColor: colors.border.medium }]}>
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                  {selectedToSettle.size} Approved selected
                </Text>
                <Pressable
                  onPress={() => setUtrModalOpen(true)}
                  style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
                >
                  <Text style={styles.smallBtnText}>Record UTR &amp; Settle</Text>
                </Pressable>
              </View>
            )}

            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
              Ready for UTR Settlement ({approvedRows.length})
            </Text>
            {approvedRows.length === 0 ? (
              <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                  No approved batches pending UTR right now. SuperAdmin approves Waiting batches first.
                </Text>
              </View>
            ) : (
              approvedRows.map((p) => {
                const checked = selectedToSettle.has(p.userId);
                return (
                  <Pressable
                    key={p.userId}
                    onPress={() => toggleSettleRow(p.userId)}
                    style={[styles.card, { backgroundColor: colors.background.card, borderColor: checked ? colors.brand.primary : colors.border.light }]}
                  >
                    <View style={styles.rowBetween}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
                        <Ionicons
                          name={checked ? 'checkbox' : 'square-outline'}
                          size={20}
                          color={checked ? colors.brand.primary : colors.text.tertiary}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{p.name}</Text>
                          <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                            {p.branchName} · {p.empId}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.amountText, { color: '#059669' }]}>
                        {formatINR(p.totalIncentive)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            )}

            <Text style={[styles.sectionTitle, { color: colors.text.primary, marginTop: Spacing.md }]}>
              Settled UTR Ledger ({paidRows.length})
            </Text>
            {paidRows.map((p) => (
              <View
                key={p.userId}
                style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <View>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{p.name}</Text>
                    <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                      UTR: {p.utrNumber} · {p.branchName}
                    </Text>
                  </View>
                  <Text style={[styles.amountText, { color: '#059669' }]}>{formatINR(p.totalIncentive)}</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {subTab === 'reports' && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
              Active Module Incentive Rates
            </Text>
            {snap.moduleRates.map((r) => (
              <View
                key={r.name}
                style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <View>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{r.name}</Text>
                    <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                      {r.moduleName} · {r.qualified} qualified
                    </Text>
                  </View>
                  <Text style={[styles.amountText, { color: colors.text.primary }]}>
                    {formatINR(r.rate)} / lead
                  </Text>
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <Modal visible={utrModalOpen} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>Record Bank UTR Settlement</Text>
            <Text style={[styles.cardSub, { color: colors.text.secondary, marginBottom: 10 }]}>
              Enter UTR / NEFT reference to mark {selectedToSettle.size} payout(s) as Paid
            </Text>
            <TextInput
              value={utrNumber}
              onChangeText={setUtrNumber}
              placeholder="UTR Number (e.g. UTR902551)"
              placeholderTextColor={colors.text.tertiary}
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light }]}
            />
            <TextInput
              value={utrNote}
              onChangeText={setUtrNote}
              placeholder="Optional settlement remark..."
              placeholderTextColor={colors.text.tertiary}
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light }]}
            />
            <View style={styles.actionRow}>
              <Pressable onPress={() => setUtrModalOpen(false)} style={styles.modalCancel}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmSettle}
                style={[styles.btnSolid, { backgroundColor: colors.brand.primary }]}
              >
                <Text style={styles.btnSolidText}>Confirm Payment</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 2 },
  subTabBar: { borderBottomWidth: 1, maxHeight: 44 },
  subTab: { paddingHorizontal: 14, paddingVertical: 11 },
  subTabText: { fontSize: 12, fontWeight: '700' },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md },
  kpiBox: {
    width: '48.5%',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  kpiLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  kpiValue: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  kpiSub: { fontSize: 10, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: 8 },
  btnSolid: {
    flex: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: 11,
    alignItems: 'center',
  },
  btnSolidText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  btnOutline: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingVertical: 11,
    alignItems: 'center',
  },
  btnOutlineText: { fontSize: 12, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 9 },
  chipRow: { marginBottom: Spacing.sm },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  selectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  smallBtn: { borderRadius: BorderRadius.md, paddingHorizontal: 12, paddingVertical: 7 },
  smallBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  amountText: { fontSize: 15, fontWeight: '800' },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 10, fontWeight: '700' },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: Spacing.sm },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  modalCancel: { justifyContent: 'center', paddingHorizontal: 12 },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: Spacing.sm,
  },
});
