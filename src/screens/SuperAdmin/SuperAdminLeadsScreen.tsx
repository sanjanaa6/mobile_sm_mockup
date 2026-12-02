import {
  updateMockLeadStatus,
  useMobileMockStore,
  type MockRoleLead,
} from '@/data/mobileMockStore';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import type { LeadStatus } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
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

const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const STATUS_BADGES: Record<string, { bg: string; text: string }> = {
  Qualified: { bg: '#E0E7FF', text: '#3730A3' },
  Hot: { bg: '#FEE2E2', text: '#991B1B' },
  'Follow Up': { bg: '#FEF3C7', text: '#92400E' },
  Confirmed: { bg: '#DBEAFE', text: '#1E40AF' },
  Converted: { bg: '#D1FAE5', text: '#047857' },
  'Out of Reach': { bg: '#F3F4F6', text: '#4B5563' },
  Cold: { bg: '#E5E7EB', text: '#374151' },
};

const EDIT_STATUSES: LeadStatus[] = [
  'Qualified',
  'Hot',
  'Follow Up',
  'Confirmed',
  'Converted',
  'Out of Reach',
  'Cold',
];

export function SuperAdminLeadsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const snap = useMobileMockStore();

  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState<number>(0);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [activeLead, setActiveLead] = useState<MockRoleLead | null>(null);
  const [draftStatus, setDraftStatus] = useState<LeadStatus>('Converted');
  const [draftRev, setDraftRev] = useState('');
  const [draftNote, setDraftNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snap.leads.filter((l) => {
      if (branchId && l.branchId !== branchId) return false;
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (q) {
        const hay = `${l.registrationNumber} ${l.model} ${l.customerName} ${l.createdByName} ${l.submodule}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [snap.leads, search, branchId, statusFilter]);

  const openDetails = (lead: MockRoleLead) => {
    setActiveLead(lead);
    setDraftStatus(lead.status);
    setDraftRev(String(lead.generatedRevenue || lead.potentialRevenue));
    setDraftNote(lead.notes);
  };

  const handleSaveLead = () => {
    if (!activeLead) return;
    updateMockLeadStatus(
      activeLead.id,
      draftStatus,
      Number(draftRev) || activeLead.potentialRevenue,
      draftNote,
    );
    setActiveLead(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.header.text }]}>All Leads ({filtered.length})</Text>
            <Text style={[styles.headerSub, { color: colors.text.secondary }]}>SuperAdmin Lead Directory &amp; Status Updates</Text>
          </View>
          <Pressable
            onPress={() =>
              router.push({ pathname: '/vehicle-details', params: { registrationNumber: 'KA01MN4821' } })
            }
            style={[styles.lookupBtn, { backgroundColor: colors.background.tertiary, borderColor: colors.border.light }]}
          >
            <Ionicons name="car-outline" size={14} color={colors.text.primary} />
            <Text style={[styles.lookupBtnText, { color: colors.text.primary }]}>RC Lookup</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <View style={styles.filterSection}>
        <View style={[styles.searchBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <Ionicons name="search-outline" size={16} color={colors.text.tertiary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search vehicle reg, customer, SA, module..."
            placeholderTextColor={colors.text.tertiary}
            style={[styles.searchInput, { color: colors.text.primary }]}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {['All', 'Qualified', 'Hot', 'Follow Up', 'Confirmed', 'Converted', 'Out of Reach'].map(
            (st) => {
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
                    {st}
                  </Text>
                </Pressable>
              );
            },
          )}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          <Pressable
            onPress={() => setBranchId(0)}
            style={[
              styles.chip,
              {
                backgroundColor: branchId === 0 ? colors.brand.primary : colors.background.card,
                borderColor: branchId === 0 ? colors.brand.primary : colors.border.light,
              },
            ]}
          >
            <Text style={[styles.chipText, { color: branchId === 0 ? '#FFFFFF' : colors.text.secondary }]}>
              All Branches
            </Text>
          </Pressable>
          {snap.branches.slice(0, 4).map((b) => {
            const active = branchId === b.id;
            return (
              <Pressable
                key={b.id}
                onPress={() => setBranchId(b.id)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.brand.primary : colors.background.card,
                    borderColor: active ? colors.brand.primary : colors.border.light,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.secondary }]}>
                  {b.name.replace('Nandi Toyota ', '')}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {filtered.map((lead) => {
          const st = STATUS_BADGES[lead.status] ?? STATUS_BADGES.Qualified;
          return (
            <Pressable
              key={lead.id}
              onPress={() => openDetails(lead)}
              style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
            >
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                    #{lead.id} · {lead.registrationNumber} ({lead.model})
                  </Text>
                  <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                    {lead.customerName} · {lead.submodule} · {lead.leadType}
                  </Text>
                </View>
                <View style={[styles.pill, { backgroundColor: st.bg }]}>
                  <Text style={[styles.pillText, { color: st.text }]}>{lead.status}</Text>
                </View>
              </View>

              <Text style={[styles.cardSub, { color: colors.text.secondary, marginTop: 4 }]}>
                {lead.branchName} · SA: {lead.createdByName}
                {lead.assignedPicName ? ` · PIC: ${lead.assignedPicName}` : ''}
              </Text>

              <View style={[styles.rowBetween, { marginTop: Spacing.sm, paddingTop: Spacing.xs, borderTopWidth: 1, borderTopColor: colors.border.light }]}>
                <Text style={[styles.amountText, { color: '#059669' }]}>
                  {lead.generatedRevenue > 0
                    ? `Converted ${formatINR(lead.generatedRevenue)}`
                    : `Est. ${formatINR(lead.potentialRevenue)}`}
                </Text>
                <Text style={[styles.tapHint, { color: colors.brand.primary }]}>
                  Inspect &amp; Update &gt;
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Lead Details + Status Update Modal (Mirrors Web /lead-details/:id) */}
      <Modal visible={!!activeLead} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={styles.modalScroll}>
            <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
              <View style={styles.rowBetween}>
                <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
                  Lead #{activeLead?.id} Details
                </Text>
                <Pressable onPress={() => setActiveLead(null)}>
                  <Ionicons name="close" size={22} color={colors.text.secondary} />
                </Pressable>
              </View>

              <View style={[styles.detailBox, { backgroundColor: colors.background.tertiary }]}>
                <Text style={[styles.detailLine, { color: colors.text.primary }]}>
                  Vehicle: {activeLead?.registrationNumber} ({activeLead?.model})
                </Text>
                <Text style={[styles.detailLine, { color: colors.text.primary }]}>
                  Customer: {activeLead?.customerName} ({activeLead?.customerPhone})
                </Text>
                <Text style={[styles.detailLine, { color: colors.text.secondary }]}>
                  Module: {activeLead?.submodule} · Purpose: {activeLead?.purposeOfVisit}
                </Text>
                <Text style={[styles.detailLine, { color: colors.text.secondary }]}>
                  Branch: {activeLead?.branchName} · SA: {activeLead?.createdByName}
                </Text>
              </View>

              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Update Lead Status</Text>
              <View style={styles.statusGrid}>
                {EDIT_STATUSES.map((st) => {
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

              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Revenue Generated (INR)</Text>
              <TextInput
                value={draftRev}
                onChangeText={setDraftRev}
                keyboardType="numeric"
                style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light }]}
              />

              <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Notes</Text>
              <TextInput
                value={draftNote}
                onChangeText={setDraftNote}
                multiline
                style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light, minHeight: 60 }]}
              />

              <View style={[styles.rowBetween, { marginTop: Spacing.md }]}>
                <Pressable onPress={() => setActiveLead(null)} style={styles.cancelBtn}>
                  <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={handleSaveLead}
                  style={[styles.saveBtn, { backgroundColor: colors.brand.primary }]}
                >
                  <Text style={styles.saveBtnText}>Save Lead Update</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 11, marginTop: 2 },
  lookupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  lookupBtnText: { fontSize: 11, fontWeight: '600' },
  filterSection: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.sm },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 38,
    marginBottom: 8,
  },
  searchInput: { flex: 1, fontSize: 13 },
  chipRow: { flexGrow: 0, marginBottom: 8 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 5,
    marginRight: 6,
  },
  chipText: { fontSize: 11, fontWeight: '600' },
  scrollContent: { padding: Spacing.lg, paddingTop: 4, paddingBottom: Spacing['2xl'] },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 13, fontWeight: '700' },
  cardSub: { fontSize: 11, marginTop: 2 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 10, fontWeight: '700' },
  amountText: { fontSize: 13, fontWeight: '700' },
  tapHint: { fontSize: 11, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center' },
  modalScroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.lg },
  modalCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg },
  modalTitle: { fontSize: 16, fontWeight: '700' },
  detailBox: { borderRadius: BorderRadius.md, padding: Spacing.sm, marginVertical: Spacing.sm, gap: 3 },
  detailLine: { fontSize: 12 },
  inputLabel: { fontSize: 12, fontWeight: '600', marginTop: 8, marginBottom: 4 },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  input: { borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13 },
  cancelBtn: { padding: 8 },
  saveBtn: { borderRadius: BorderRadius.md, paddingHorizontal: 16, paddingVertical: 9 },
  saveBtnText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
});
