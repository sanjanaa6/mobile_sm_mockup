import {
  decideMobilePayouts,
  updateMockModuleRates,
  useMobileMockStore,
  type MobilePayoutStatus,
  type MockModuleRate,
} from '@/data/mobileMockStore';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type IncentivesSubTab = 'sa-users' | 'config' | 'reports' | 'overview';
type ReportDim = 'overall' | 'branch' | 'person' | 'category';

const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const SUPERADMIN_STATUS_LABELS: Record<MobilePayoutStatus, string> = {
  'To be Paid': 'Yet to Pay',
  'Waiting for approval': 'Waiting for approval',
  Approved: 'Approved',
  'On hold': 'On hold',
  Rejected: 'Rejected',
  Paid: 'Paid',
};

const ALL_STATUSES: MobilePayoutStatus[] = [
  'To be Paid',
  'Waiting for approval',
  'Approved',
  'On hold',
  'Rejected',
  'Paid',
];

const STATUS_STYLE: Record<MobilePayoutStatus, { bg: string; text: string }> = {
  'To be Paid': { bg: '#E2E8F0', text: '#334155' },
  'Waiting for approval': { bg: '#FEF3C7', text: '#92400E' },
  Approved: { bg: '#E0F2FE', text: '#0369A1' },
  'On hold': { bg: '#FFEDD5', text: '#C2410C' },
  Rejected: { bg: '#FFE4E6', text: '#BE123C' },
  Paid: { bg: '#D1FAE5', text: '#047857' },
};

export function SuperAdminIncentivesScreen() {
  const { colors } = useAppTheme();
  const snap = useMobileMockStore();

  const [subTab, setSubTab] = useState<IncentivesSubTab>('sa-users');
  const [statusFilter, setStatusFilter] = useState<MobilePayoutStatus | 'All'>('All');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [expandedUserId, setExpandedUserId] = useState<number | null>(null);
  const [decisionModal, setDecisionModal] = useState<'On hold' | 'Rejected' | null>(null);
  const [decisionNote, setDecisionNote] = useState('');

  // Incentive Config draft state
  const [draftRates, setDraftRates] = useState<MockModuleRate[]>(snap.moduleRates);
  const [savedNotice, setSavedNotice] = useState(false);

  // Reports dimension
  const [reportDim, setReportDim] = useState<ReportDim>('overall');

  useEffect(() => {
    setDraftRates(snap.moduleRates);
  }, [snap.moduleRates]);

  const isRowSelectable = (s: MobilePayoutStatus) =>
    s === 'Waiting for approval' || s === 'On hold';

  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snap.payouts.filter((u) => {
      if (statusFilter !== 'All' && u.status !== statusFilter) return false;
      if (q) {
        const hay = `${u.name} ${u.empId} ${u.branchName} ${SUPERADMIN_STATUS_LABELS[u.status]}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snap.payouts, statusFilter, search]);

  const selectedRows = snap.payouts.filter((u) => selectedIds.has(u.userId));
  const approvableOrRejectable = selectedRows.filter(
    (u) => u.status === 'Waiting for approval' || u.status === 'On hold',
  );
  const holdable = selectedRows.filter((u) => u.status === 'Waiting for approval');

  const toggleSelect = (userId: number, status: MobilePayoutStatus) => {
    if (!isRowSelectable(status)) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) next.delete(userId);
      else next.add(userId);
      return next;
    });
  };

  const applyDecision = (targetStatus: 'Approved' | 'On hold' | 'Rejected', note?: string) => {
    const list = targetStatus === 'On hold' ? holdable : approvableOrRejectable;
    if (list.length === 0) return;
    decideMobilePayouts(
      list.map((x) => x.userId),
      targetStatus,
      note,
    );
    setSelectedIds(new Set());
    setDecisionModal(null);
    setDecisionNote('');
  };

  const hasRateChanges = JSON.stringify(draftRates) !== JSON.stringify(snap.moduleRates);

  const saveConfig = () => {
    updateMockModuleRates(draftRates);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const paidRows = snap.payouts.filter((p) => p.status === 'Paid');

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>Incentives &amp; Payouts</Text>
          <Text style={[styles.headerSub, { color: colors.text.secondary }]}>
            SuperAdmin: SA/BSA Users, Incentive Config, Reports &amp; Overview
          </Text>
        </View>
      </SafeAreaView>

      {/* Top Sub-Tabs Mirroring Web SuperAdmin */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.subTabBar, { backgroundColor: colors.background.card, borderBottomColor: colors.border.light }]}>
        {(
          [
            { key: 'sa-users', label: 'SA/BSA Users List' },
            { key: 'config', label: 'Incentive Config' },
            { key: 'reports', label: 'Reports & Ledger' },
            { key: 'overview', label: 'Payout Overview' },
          ] as Array<{ key: IncentivesSubTab; label: string }>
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
              <Text
                style={[
                  styles.subTabText,
                  { color: active ? colors.brand.primary : colors.text.secondary },
                ]}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {subTab === 'sa-users' && (
          <>
            {/* KPI Status Cards */}
            <View style={styles.kpiGrid}>
              {ALL_STATUSES.map((st) => {
                const matching = snap.payouts.filter((p) => p.status === st);
                const amt = matching.reduce((s, x) => s + x.totalIncentive, 0);
                const active = statusFilter === st;
                const stStyle = STATUS_STYLE[st];
                return (
                  <Pressable
                    key={st}
                    onPress={() => setStatusFilter((cur) => (cur === st ? 'All' : st))}
                    style={[
                      styles.kpiCard,
                      {
                        backgroundColor: colors.background.card,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <View style={[styles.pill, { backgroundColor: stStyle.bg, alignSelf: 'flex-start' }]}>
                      <Text style={[styles.pillText, { color: stStyle.text }]}>
                        {SUPERADMIN_STATUS_LABELS[st]}
                      </Text>
                    </View>
                    <Text style={[styles.kpiVal, { color: colors.text.primary }]}>
                      {formatINR(amt)}
                    </Text>
                    <Text style={[styles.cardSub, { color: colors.text.tertiary }]}>
                      {matching.length} user{matching.length === 1 ? '' : 's'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Search & SuperAdmin Action Buttons (Approve / On hold / Reject only) */}
            <View style={[styles.searchBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Ionicons name="search-outline" size={16} color={colors.text.tertiary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search SA/BSA user, ID, branch..."
                placeholderTextColor={colors.text.tertiary}
                style={[styles.searchInput, { color: colors.text.primary }]}
              />
            </View>

            <View style={styles.actionToolbar}>
              <Pressable
                disabled={approvableOrRejectable.length === 0}
                onPress={() => applyDecision('Approved')}
                style={[
                  styles.toolbarBtn,
                  {
                    backgroundColor: approvableOrRejectable.length > 0 ? '#059669' : '#CBD5E1',
                  },
                ]}
              >
                <Text style={styles.toolbarBtnText}>
                  Approve{approvableOrRejectable.length > 0 ? ` (${approvableOrRejectable.length})` : ''}
                </Text>
              </Pressable>
              <Pressable
                disabled={holdable.length === 0}
                onPress={() => setDecisionModal('On hold')}
                style={[
                  styles.toolbarBtnOutline,
                  {
                    borderColor: holdable.length > 0 ? '#EA580C' : '#CBD5E1',
                  },
                ]}
              >
                <Text style={[styles.toolbarBtnOutlineText, { color: holdable.length > 0 ? '#EA580C' : '#94A3B8' }]}>
                  On hold
                </Text>
              </Pressable>
              <Pressable
                disabled={approvableOrRejectable.length === 0}
                onPress={() => setDecisionModal('Rejected')}
                style={[
                  styles.toolbarBtnOutline,
                  {
                    borderColor: approvableOrRejectable.length > 0 ? '#E11D48' : '#CBD5E1',
                  },
                ]}
              >
                <Text style={[styles.toolbarBtnOutlineText, { color: approvableOrRejectable.length > 0 ? '#E11D48' : '#94A3B8' }]}>
                  Reject
                </Text>
              </Pressable>
            </View>

            {/* Users List */}
            {visibleUsers.map((u) => {
              const selectable = isRowSelectable(u.status);
              const checked = selectedIds.has(u.userId);
              const isOpen = expandedUserId === u.userId;
              const badge = STATUS_STYLE[u.status];
              return (
                <View
                  key={u.userId}
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.background.card,
                      borderColor: checked ? colors.brand.primary : colors.border.light,
                    },
                  ]}
                >
                  <View style={styles.rowTop}>
                    <Pressable
                      disabled={!selectable}
                      onPress={() => toggleSelect(u.userId, u.status)}
                      style={[
                        styles.checkbox,
                        {
                          borderColor: selectable ? colors.brand.primary : colors.border.light,
                          backgroundColor: checked ? colors.brand.primary : 'transparent',
                          opacity: selectable ? 1 : 0.4,
                        },
                      ]}
                    >
                      {checked && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
                    </Pressable>

                    <View style={{ flex: 1 }}>
                      <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                        {u.name} ({u.roleType})
                      </Text>
                      <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                        {u.empId} · {u.branchName} · {u.qualifiedLeads} qualified leads
                      </Text>
                      {u.utrNumber && (
                        <Text style={[styles.cardSub, { color: '#047857', fontWeight: '600' }]}>
                          UTR: {u.utrNumber}
                        </Text>
                      )}
                      {u.decisionNote && (
                        <Text style={[styles.cardSub, { color: colors.text.tertiary }]}>
                          Note: {u.decisionNote}
                        </Text>
                      )}
                    </View>

                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <Text style={[styles.amountText, { color: colors.text.primary }]}>
                        {formatINR(u.totalIncentive)}
                      </Text>
                      <View style={[styles.pill, { backgroundColor: badge.bg }]}>
                        <Text style={[styles.pillText, { color: badge.text }]}>
                          {SUPERADMIN_STATUS_LABELS[u.status]}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => setExpandedUserId(isOpen ? null : u.userId)}
                    style={[styles.expandRow, { borderTopColor: colors.border.light }]}
                  >
                    <Text style={[styles.expandText, { color: colors.brand.primary }]}>
                      {u.modulesBreakdown.length} module(s) breakdown
                    </Text>
                    <Ionicons
                      name={isOpen ? 'chevron-up' : 'chevron-down'}
                      size={16}
                      color={colors.brand.primary}
                    />
                  </Pressable>

                  {isOpen && (
                    <View style={{ marginTop: 8, gap: 6 }}>
                      {u.modulesBreakdown.map((m) => (
                        <View
                          key={m.name}
                          style={[styles.modRowBox, { backgroundColor: colors.background.tertiary }]}
                        >
                          <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                            {m.name} ({m.count} leads)
                          </Text>
                          <Text style={[styles.amountText, { color: colors.brand.primary }]}>
                            {formatINR(m.amount)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}

        {subTab === 'config' && (
          <>
            <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                    Module-wise Incentive Config
                  </Text>
                  <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                    Same module rates shared with Accounts Executive. Saving updates Yet to Pay amounts.
                  </Text>
                </View>
                <Pressable
                  disabled={!hasRateChanges}
                  onPress={saveConfig}
                  style={[
                    styles.saveBtn,
                    { backgroundColor: hasRateChanges ? colors.brand.primary : '#CBD5E1' },
                  ]}
                >
                  <Text style={styles.saveBtnText}>Save</Text>
                </Pressable>
              </View>
              {savedNotice && (
                <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700', marginTop: 6 }}>
                  Saved module incentive rates.
                </Text>
              )}
            </View>

            {draftRates.map((mod) => (
              <View
                key={mod.id}
                style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                      {mod.name} ({mod.moduleName})
                    </Text>
                    <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                      10 qualified leads = {formatINR(mod.enabled ? mod.rate * 10 : 0)}
                    </Text>
                  </View>
                  <Switch
                    value={mod.enabled}
                    onValueChange={(val) =>
                      setDraftRates((prev) =>
                        prev.map((m) => (m.id === mod.id ? { ...m, enabled: val } : m)),
                      )
                    }
                    trackColor={{ false: '#CBD5E1', true: colors.brand.primary }}
                  />
                </View>
                <View style={[styles.rowBetween, { marginTop: Spacing.sm }]}>
                  <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                    Rate per qualified lead (INR):
                  </Text>
                  <TextInput
                    value={String(mod.rate)}
                    editable={mod.enabled}
                    keyboardType="numeric"
                    onChangeText={(txt) => {
                      const num = Math.max(0, Math.round(Number(txt) || 0));
                      setDraftRates((prev) =>
                        prev.map((m) => (m.id === mod.id ? { ...m, rate: num } : m)),
                      );
                    }}
                    style={[styles.rateInput, { color: colors.text.primary, borderColor: colors.border.light }]}
                  />
                </View>
              </View>
            ))}
          </>
        )}

        {subTab === 'reports' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
              {(
                [
                  { key: 'overall', label: 'Overall' },
                  { key: 'branch', label: 'By Branch' },
                  { key: 'person', label: 'By Person' },
                  { key: 'category', label: 'By Category' },
                ] as Array<{ key: ReportDim; label: string }>
              ).map((d) => {
                const active = reportDim === d.key;
                return (
                  <Pressable
                    key={d.key}
                    onPress={() => setReportDim(d.key)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.brand.primary : colors.background.card,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                      {d.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Text style={[styles.cardTitle, { color: colors.text.primary, marginBottom: 6 }]}>
                Incentive Report ({reportDim.toUpperCase()})
              </Text>
              {reportDim === 'overall' && (
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                  Total Pool: {formatINR(snap.payouts.reduce((s, x) => s + x.totalIncentive, 0))} ·{' '}
                  {snap.payouts.reduce((s, x) => s + x.qualifiedLeads, 0)} qualified leads across{' '}
                  {snap.payouts.length} users
                </Text>
              )}
              {reportDim === 'branch' &&
                snap.branches.slice(0, 4).map((b) => (
                  <View key={b.id} style={[styles.modRowBox, { backgroundColor: colors.background.tertiary, marginTop: 6 }]}>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{b.name}</Text>
                    <Text style={[styles.amountText, { color: '#059669' }]}>
                      {b.qualifiedLeads} qual · {formatINR(b.qualifiedLeads * 360)}
                    </Text>
                  </View>
                ))}
              {reportDim === 'person' &&
                snap.payouts.map((p) => (
                  <View key={p.userId} style={[styles.modRowBox, { backgroundColor: colors.background.tertiary, marginTop: 6 }]}>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{p.name}</Text>
                    <Text style={[styles.amountText, { color: colors.brand.primary }]}>
                      {formatINR(p.totalIncentive)} ({SUPERADMIN_STATUS_LABELS[p.status]})
                    </Text>
                  </View>
                ))}
              {reportDim === 'category' &&
                snap.moduleRates.map((m) => (
                  <View key={m.id} style={[styles.modRowBox, { backgroundColor: colors.background.tertiary, marginTop: 6 }]}>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{m.name}</Text>
                    <Text style={[styles.amountText, { color: colors.brand.primary }]}>
                      {m.qualified} qual · {formatINR(m.qualified * m.rate)}
                    </Text>
                  </View>
                ))}
            </View>

            <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Text style={[styles.cardTitle, { color: colors.text.primary, marginBottom: 6 }]}>
                UTR Settlement Payments ({paidRows.length})
              </Text>
              {paidRows.map((p) => (
                <View key={p.userId} style={[styles.modRowBox, { backgroundColor: '#ECFDF5', marginTop: 4 }]}>
                  <View>
                    <Text style={[styles.cardTitle, { color: '#065F46' }]}>{p.name} ({p.empId})</Text>
                    <Text style={[styles.cardSub, { color: '#047857' }]}>UTR: {p.utrNumber}</Text>
                  </View>
                  <Text style={[styles.amountText, { color: '#047857' }]}>{formatINR(p.totalIncentive)}</Text>
                </View>
              ))}
            </View>
          </>
        )}

        {subTab === 'overview' && (
          <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.cardTitle, { color: colors.text.primary, marginBottom: 8 }]}>
              Where Incentives Stand (Organization Totals)
            </Text>
            {ALL_STATUSES.map((st) => {
              const items = snap.payouts.filter((p) => p.status === st);
              const total = items.reduce((s, x) => s + x.totalIncentive, 0);
              const badge = STATUS_STYLE[st];
              return (
                <View key={st} style={[styles.modRowBox, { backgroundColor: colors.background.tertiary, marginBottom: 6 }]}>
                  <View style={[styles.pill, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.pillText, { color: badge.text }]}>
                      {SUPERADMIN_STATUS_LABELS[st]}
                    </Text>
                  </View>
                  <Text style={[styles.amountText, { color: colors.text.primary }]}>
                    {formatINR(total)} ({items.length})
                  </Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* On hold / Reject Reason Modal */}
      <Modal visible={decisionModal !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
              Mark as {decisionModal}?
            </Text>
            <Text style={[styles.cardSub, { color: colors.text.secondary, marginBottom: 8 }]}>
              Optional reason note for Accounts Executive:
            </Text>
            <TextInput
              value={decisionNote}
              onChangeText={setDecisionNote}
              placeholder="Enter note..."
              placeholderTextColor={colors.text.tertiary}
              style={[styles.noteInput, { color: colors.text.primary, borderColor: colors.border.light }]}
            />
            <View style={[styles.rowBetween, { marginTop: Spacing.md }]}>
              <Pressable onPress={() => setDecisionModal(null)} style={{ padding: 8 }}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => decisionModal && applyDecision(decisionModal, decisionNote)}
                style={[styles.saveBtn, { backgroundColor: decisionModal === 'Rejected' ? '#E11D48' : '#EA580C' }]}
              >
                <Text style={styles.saveBtnText}>Confirm {decisionModal}</Text>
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
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 11, marginTop: 2 },
  subTabBar: { flexGrow: 0, borderBottomWidth: 1 },
  subTab: { paddingHorizontal: 14, paddingVertical: 11 },
  subTabText: { fontSize: 12, fontWeight: '700' },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md },
  kpiCard: { width: '48.5%', borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.sm },
  kpiVal: { fontSize: 16, fontWeight: '800', marginTop: 6 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 10, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 38,
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontSize: 13 },
  actionToolbar: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  toolbarBtn: { flex: 1, borderRadius: BorderRadius.md, paddingVertical: 9, alignItems: 'center' },
  toolbarBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  toolbarBtnOutline: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  toolbarBtnOutlineText: { fontSize: 12, fontWeight: '700' },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  cardTitle: { fontSize: 13, fontWeight: '700' },
  cardSub: { fontSize: 11, marginTop: 2 },
  amountText: { fontSize: 14, fontWeight: '700' },
  expandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.xs,
    borderTopWidth: 1,
  },
  expandText: { fontSize: 11, fontWeight: '700' },
  modRowBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  saveBtn: { borderRadius: BorderRadius.md, paddingHorizontal: 14, paddingVertical: 8 },
  saveBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  rateInput: {
    width: 90,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 5,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '700',
  },
  chipRow: { flexGrow: 0, marginBottom: Spacing.md },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  noteInput: { borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13 },
});
