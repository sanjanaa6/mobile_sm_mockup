import {
  assignLeadToSecondaryPic,
  SECONDARY_PIC_OPTIONS,
  updateMockLeadStatus,
  useMobileMockStore,
  type MockRoleLead,
} from '@/data/mobileMockStore';
import { useAuth } from '@/hooks/useAuth';
import { AccountsExecutiveScreen } from '@/screens/AccountsExecutive/AccountsExecutiveScreen';
import { ServiceAdvisorEarningsScreen } from '@/screens/ServiceAdvisor/ServiceAdvisorEarningsScreen';
import { SuperAdminIncentivesScreen } from '@/screens/SuperAdmin/SuperAdminIncentivesScreen';
import { TeamLeadScreen } from '@/screens/TeamLead/TeamLeadScreen';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import type { LeadStatus } from '@/types/vehicle';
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

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

const LEAD_STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Qualified: { bg: '#E0E7FF', text: '#3730A3' },
  Hot: { bg: '#FEE2E2', text: '#991B1B' },
  'Follow Up': { bg: '#FEF3C7', text: '#92400E' },
  Confirmed: { bg: '#DBEAFE', text: '#1E40AF' },
  Converted: { bg: '#D1FAE5', text: '#047857' },
  'Out of Reach': { bg: '#F3F4F6', text: '#4B5563' },
  Cold: { bg: '#E5E7EB', text: '#374151' },
};

const PIC_STATUS_CHOICES: LeadStatus[] = [
  'Qualified',
  'Follow Up',
  'Confirmed',
  'Converted',
  'Out of Reach',
  'Cold',
];

function PicLeadQueueView({
  mode,
}: {
  mode: 'Primary PIC' | 'Secondary PIC' | 'Branch PIC' | 'Module Manager';
}) {
  const { colors } = useAppTheme();
  const snap = useMobileMockStore();
  const active = snap.activeAccount;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedLead, setSelectedLead] = useState<MockRoleLead | null>(null);
  const [actionMode, setActionMode] = useState<'assign' | 'status' | null>(null);
  const [draftStatus, setDraftStatus] = useState<LeadStatus>('Converted');
  const [draftRevenue, setDraftRevenue] = useState('');
  const [draftNote, setDraftNote] = useState('');

  const scopedLeads = useMemo(() => {
    if (mode === 'Secondary PIC') {
      return snap.leads.filter((l) => l.assignedPicId === active.userId);
    }
    if (mode === 'Branch PIC') {
      return snap.leads.filter((l) => l.branchId === active.branchId);
    }
    if (mode === 'Module Manager') {
      return active.submoduleName
        ? snap.leads.filter((l) => l.submodule === active.submoduleName)
        : snap.leads;
    }
    return active.submoduleName
      ? snap.leads.filter((l) => l.submodule === active.submoduleName || l.branchId === active.branchId)
      : snap.leads;
  }, [snap.leads, mode, active.userId, active.branchId, active.submoduleName]);

  const visibleLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedLeads.filter((l) => {
      if (statusFilter === 'Unassigned' && l.assignedPicId) return false;
      if (statusFilter !== 'All' && statusFilter !== 'Unassigned' && l.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${l.registrationNumber} ${l.model} ${l.customerName} ${l.branchName} ${l.createdByName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [scopedLeads, statusFilter, search]);

  const convertedRev = scopedLeads.reduce((s, l) => s + l.generatedRevenue, 0);
  const unassignedCount = scopedLeads.filter((l) => !l.assignedPicId).length;
  const chips =
    mode === 'Secondary PIC'
      ? ['All', 'Follow Up', 'Qualified', 'Confirmed', 'Converted']
      : ['All', 'Unassigned', 'Qualified', 'Hot', 'Follow Up', 'Confirmed', 'Converted'];

  const canAssign = mode === 'Primary PIC' || mode === 'Branch PIC' || mode === 'Module Manager';

  const openStatusModal = (lead: MockRoleLead) => {
    setSelectedLead(lead);
    setDraftStatus(lead.status);
    setDraftRevenue(String(lead.generatedRevenue || lead.potentialRevenue));
    setDraftNote(lead.notes);
    setActionMode('status');
  };

  const handleSaveStatus = () => {
    if (!selectedLead) return;
    const rev = Number(draftRevenue) || selectedLead.potentialRevenue;
    updateMockLeadStatus(selectedLead.id, draftStatus, rev, draftNote);
    setActionMode(null);
    setSelectedLead(null);
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <View style={styles.kpiGrid}>
        <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>QUEUE LEADS</Text>
          <Text style={[styles.kpiValue, { color: colors.text.primary }]}>{scopedLeads.length}</Text>
        </View>
        <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>
            {canAssign ? 'UNASSIGNED' : 'FOLLOW UPS'}
          </Text>
          <Text style={[styles.kpiValue, { color: '#D97706' }]}>
            {canAssign
              ? unassignedCount
              : scopedLeads.filter((l) => l.status === 'Follow Up').length}
          </Text>
        </View>
        <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>REVENUE</Text>
          <Text style={[styles.kpiValue, { color: '#059669' }]}>{formatINR(convertedRev)}</Text>
        </View>
      </View>

      <View style={[styles.searchBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
        <Ionicons name="search" size={16} color={colors.text.tertiary} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search vehicle, customer, SA, branch..."
          placeholderTextColor={colors.text.tertiary}
          style={[styles.searchInput, { color: colors.text.primary }]}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {chips.map((c) => {
          const activeChip = statusFilter === c;
          return (
            <Pressable
              key={c}
              onPress={() => setStatusFilter(c)}
              style={[
                styles.chip,
                {
                  backgroundColor: activeChip ? colors.brand.primary : colors.background.card,
                  borderColor: activeChip ? colors.brand.primary : colors.border.light,
                },
              ]}
            >
              <Text style={[styles.chipText, { color: activeChip ? '#FFFFFF' : colors.text.primary }]}>
                {c}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {visibleLeads.length === 0 ? (
        <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Text style={[styles.cardSub, { color: colors.text.secondary, textAlign: 'center' }]}>
            No leads in this filter.
          </Text>
        </View>
      ) : (
        visibleLeads.map((lead) => {
          const st = LEAD_STATUS_COLORS[lead.status] ?? LEAD_STATUS_COLORS.Qualified;
          return (
            <View
              key={lead.id}
              style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
            >
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                    {lead.registrationNumber} · {lead.model}
                  </Text>
                  <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                    {lead.customerName} ({lead.customerPhone})
                  </Text>
                </View>
                <View style={[styles.pill, { backgroundColor: st.bg }]}>
                  <Text style={[styles.pillText, { color: st.text }]}>{lead.status}</Text>
                </View>
              </View>

              <Text style={[styles.noteText, { color: colors.text.secondary }]}>
                {lead.submodule} · SA: {lead.createdByName} · {lead.branchName}
              </Text>
              <Text style={[styles.noteText, { color: colors.text.tertiary }]}>{lead.notes}</Text>

              <View style={[styles.rowBetween, { marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: colors.border.light }]}>
                <View>
                  <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                    PIC: {lead.assignedPicName ?? 'Unassigned'} · {lead.updatedAt}
                  </Text>
                  <Text style={[styles.amountText, { color: '#059669' }]}>
                    {lead.generatedRevenue > 0
                      ? `Converted ${formatINR(lead.generatedRevenue)}`
                      : `Est. ${formatINR(lead.potentialRevenue)}`}
                  </Text>
                </View>

                <View style={styles.actionRow}>
                  {canAssign && (
                    <Pressable
                      onPress={() => {
                        setSelectedLead(lead);
                        setActionMode('assign');
                      }}
                      style={[styles.actionBtn, { borderColor: colors.brand.primary }]}
                    >
                      <Text style={[styles.actionBtnText, { color: colors.brand.primary }]}>
                        {lead.assignedPicId ? 'Reassign' : 'Assign PIC'}
                      </Text>
                    </Pressable>
                  )}
                  <Pressable
                    onPress={() => openStatusModal(lead)}
                    style={[styles.actionBtnSolid, { backgroundColor: colors.brand.primary }]}
                  >
                    <Text style={styles.actionBtnSolidText}>Update</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })
      )}

      {/* Assign Secondary PIC Modal */}
      <Modal visible={actionMode === 'assign' && !!selectedLead} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
              Assign Secondary PIC
            </Text>
            <Text style={[styles.cardSub, { color: colors.text.secondary, marginBottom: Spacing.md }]}>
              {selectedLead?.registrationNumber} · {selectedLead?.customerName}
            </Text>
            {SECONDARY_PIC_OPTIONS.map((pic) => (
              <Pressable
                key={pic.id}
                onPress={() => {
                  if (selectedLead) assignLeadToSecondaryPic(selectedLead.id, pic.id);
                  setActionMode(null);
                  setSelectedLead(null);
                }}
                style={[styles.modalOption, { borderColor: colors.border.light }]}
              >
                <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{pic.name}</Text>
                <Ionicons name="chevron-forward" size={18} color={colors.text.tertiary} />
              </Pressable>
            ))}
            <Pressable onPress={() => setActionMode(null)} style={styles.modalCancel}>
              <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Update Status Modal */}
      <Modal visible={actionMode === 'status' && !!selectedLead} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
              Update Lead Status
            </Text>
            <Text style={[styles.cardSub, { color: colors.text.secondary, marginBottom: Spacing.sm }]}>
              {selectedLead?.registrationNumber} · {selectedLead?.submodule}
            </Text>
            <View style={styles.statusGrid}>
              {PIC_STATUS_CHOICES.map((st) => {
                const picked = draftStatus === st;
                return (
                  <Pressable
                    key={st}
                    onPress={() => setDraftStatus(st)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: picked ? colors.brand.primary : colors.background.tertiary,
                        borderColor: picked ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: picked ? '#FFFFFF' : colors.text.primary }]}>
                      {st}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Revenue (INR)</Text>
            <TextInput
              value={draftRevenue}
              onChangeText={setDraftRevenue}
              keyboardType="numeric"
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light }]}
            />
            <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Follow-up Notes</Text>
            <TextInput
              value={draftNote}
              onChangeText={setDraftNote}
              multiline
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light, minHeight: 56 }]}
            />
            <View style={[styles.rowBetween, { marginTop: Spacing.md }]}>
              <Pressable onPress={() => setActionMode(null)} style={styles.modalCancel}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveStatus}
                style={[styles.actionBtnSolid, { backgroundColor: colors.brand.primary, paddingHorizontal: 18 }]}
              >
                <Text style={styles.actionBtnSolidText}>Save Update</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

export function RoleWorkspaceScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const role = user?.role ?? 'Service Advisor';

  if (role === 'SuperAdmin') {
    return <SuperAdminIncentivesScreen />;
  }

  if (role === 'Accounts Executive') {
    return <AccountsExecutiveScreen initialTab="users" />;
  }

  const headerTitle =
    role === 'Service Advisor'
      ? 'My Incentives'
      : role === 'Primary PIC'
        ? 'Module Lead Queue'
        : role === 'Secondary PIC'
          ? 'My Assigned Leads'
          : role === 'Branch PIC'
            ? 'Branch Lead Queue'
            : role === 'Module Manager'
              ? 'Module Leads'
              : 'SA Performance';

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>{headerTitle}</Text>
          <Text style={[styles.headerSub, { color: colors.text.secondary }]}>
            {user?.roleTitle} · {user?.branchName}
          </Text>
        </View>
      </SafeAreaView>

      {role === 'Service Advisor' ? (
        <ServiceAdvisorEarningsScreen />
      ) : role === 'Primary PIC' || role === 'Secondary PIC' || role === 'Branch PIC' || role === 'Module Manager' ? (
        <PicLeadQueueView mode={role} />
      ) : (
        <TeamLeadScreen />
      )}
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
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 2 },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  heroCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  heroLabel: { fontSize: 11, fontWeight: '700', color: 'rgba(255,255,255,0.82)', letterSpacing: 0.5 },
  heroValue: { fontSize: 28, fontWeight: '800', color: '#FFFFFF', marginTop: 6 },
  heroSub: { fontSize: 12, color: 'rgba(255,255,255,0.85)', marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: Spacing.sm },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  noteText: { fontSize: 12, marginTop: 4 },
  amountText: { fontSize: 14, fontWeight: '700' },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 11, fontWeight: '700' },
  kpiGrid: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  kpiBox: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  kpiLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  kpiValue: { fontSize: 17, fontWeight: '800', marginTop: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    marginBottom: Spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 8 },
  chipRow: { flexGrow: 0, marginBottom: Spacing.md },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  actionBtn: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  actionBtnText: { fontSize: 12, fontWeight: '700' },
  actionBtnSolid: {
    borderRadius: BorderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  actionBtnSolidText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  modSummaryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  modSummaryTag: { fontSize: 11 },
  saStatsStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
  },
  saStatItem: { fontSize: 12 },
  moduleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  modName: { fontSize: 12, fontWeight: '600', flex: 1 },
  modNumbers: { fontSize: 11, flex: 1, textAlign: 'center' },
  modRev: { fontSize: 12, fontWeight: '700', minWidth: 72, textAlign: 'right' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  modalOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: 8,
  },
  modalCancel: { paddingVertical: 8, alignItems: 'center' },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: Spacing.sm },
  inputLabel: { fontSize: 12, fontWeight: '600', marginTop: 6, marginBottom: 4 },
  input: { borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13 },
});
