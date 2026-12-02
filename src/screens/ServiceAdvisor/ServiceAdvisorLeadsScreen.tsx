import {
  updateMockLeadStatus,
  useMobileMockStore,
  type MockRoleLead,
} from '@/data/mobileMockStore';
import { useAuth } from '@/hooks/useAuth';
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

const STATUS_BADGE: Record<string, { bg: string; text: string }> = {
  Qualified: { bg: '#E0E7FF', text: '#3730A3' },
  Hot: { bg: '#FEE2E2', text: '#991B1B' },
  'Follow Up': { bg: '#FEF3C7', text: '#92400E' },
  Confirmed: { bg: '#DBEAFE', text: '#1E40AF' },
  Converted: { bg: '#D1FAE5', text: '#047857' },
  'Out of Reach': { bg: '#F3F4F6', text: '#4B5563' },
  Cold: { bg: '#E5E7EB', text: '#374151' },
};

const SA_FILTER_CHIPS = [
  'All',
  'Qualified',
  'Hot',
  'Follow Up',
  'Confirmed',
  'Converted',
  'Out of Reach',
] as const;

export function ServiceAdvisorLeadsScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const router = useRouter();
  const snap = useMobileMockStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedLead, setSelectedLead] = useState<MockRoleLead | null>(null);
  const [draftNote, setDraftNote] = useState('');

  const myLeads = useMemo(
    () => snap.leads.filter((l) => l.createdById === (user?.userId ?? 21)),
    [snap.leads, user?.userId],
  );

  const visibleLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myLeads.filter((l) => {
      if (statusFilter !== 'All' && l.status !== statusFilter) return false;
      if (q) {
        const hay = `${l.registrationNumber} ${l.model} ${l.customerName} ${l.submodule} ${l.purposeOfVisit}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [myLeads, search, statusFilter]);

  const qualifiedCount = myLeads.filter((l) => l.status !== 'Cold').length;
  const convertedRev = myLeads.reduce((s, l) => s + l.generatedRevenue, 0);

  const openNoteModal = (lead: MockRoleLead) => {
    setSelectedLead(lead);
    setDraftNote(lead.notes);
  };

  const handleSaveNote = (nextStatus?: LeadStatus) => {
    if (!selectedLead) return;
    updateMockLeadStatus(
      selectedLead.id,
      nextStatus ?? selectedLead.status,
      selectedLead.generatedRevenue || selectedLead.potentialRevenue,
      draftNote,
    );
    setSelectedLead(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.header.text }]}>My Captured Leads</Text>
            <Text style={[styles.headerSub, { color: colors.text.secondary }]}>
              {user?.displayName} · {user?.branchName}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/dashboard')}
            style={[styles.newCheckBtn, { backgroundColor: colors.background.tertiary, borderColor: colors.border.light }]}
          >
            <Ionicons name="add" size={14} color={colors.text.primary} />
            <Text style={[styles.newCheckBtnText, { color: colors.text.primary }]}>Check Vehicle</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.kpiRow}>
          <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>TOTAL LEADS</Text>
            <Text style={[styles.kpiValue, { color: colors.text.primary }]}>{myLeads.length}</Text>
          </View>
          <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>QUALIFIED</Text>
            <Text style={[styles.kpiValue, { color: '#4F46E5' }]}>{qualifiedCount}</Text>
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
            placeholder="Search vehicle no., customer, module..."
            placeholderTextColor={colors.text.tertiary}
            style={[styles.searchInput, { color: colors.text.primary }]}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {SA_FILTER_CHIPS.map((c) => {
            const active = statusFilter === c;
            return (
              <Pressable
                key={c}
                onPress={() => setStatusFilter(c)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.brand.primary : colors.background.card,
                    borderColor: active ? colors.brand.primary : colors.border.light,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {visibleLeads.length === 0 ? (
          <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
            <Text style={[styles.cardSub, { color: colors.text.secondary, textAlign: 'center' }]}>
              No leads match the current filter. Use Check Vehicle on Dashboard to create leads.
            </Text>
          </View>
        ) : (
          visibleLeads.map((lead) => {
            const st = STATUS_BADGE[lead.status] ?? STATUS_BADGE.Qualified;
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
                      {lead.customerName} · {lead.customerPhone}
                    </Text>
                  </View>
                  <View style={[styles.pill, { backgroundColor: st.bg }]}>
                    <Text style={[styles.pillText, { color: st.text }]}>{lead.status}</Text>
                  </View>
                </View>

                <View style={styles.tagRow}>
                  <View style={[styles.metaTag, { backgroundColor: colors.background.tertiary }]}>
                    <Text style={[styles.metaTagText, { color: colors.brand.primary }]}>
                      {lead.submodule}
                    </Text>
                  </View>
                  <View style={[styles.metaTag, { backgroundColor: colors.background.tertiary }]}>
                    <Text style={[styles.metaTagText, { color: colors.text.secondary }]}>
                      {lead.purposeOfVisit}
                    </Text>
                  </View>
                  <Text style={[styles.revText, { color: '#059669' }]}>
                    {lead.generatedRevenue > 0
                      ? formatINR(lead.generatedRevenue)
                      : `Est. ${formatINR(lead.potentialRevenue)}`}
                  </Text>
                </View>

                <Text style={[styles.cardSub, { color: colors.text.tertiary, marginTop: 6 }]}>
                  PIC: {lead.assignedPicName ? lead.assignedPicName : 'Pending PIC Assignment'} · Updated {lead.updatedAt}
                </Text>
                {lead.notes ? (
                  <Text style={[styles.notePreview, { color: colors.text.secondary }]}>
                    {lead.notes}
                  </Text>
                ) : null}

                <View style={[styles.actionRow, { borderTopColor: colors.border.light }]}>
                  <Pressable
                    onPress={() =>
                      router.push({
                        pathname: '/vehicle-details',
                        params: { registrationNumber: lead.registrationNumber },
                      })
                    }
                    style={[styles.btnOutline, { borderColor: colors.brand.primary }]}
                  >
                    <Text style={[styles.btnOutlineText, { color: colors.brand.primary }]}>
                      Vehicle Check
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => openNoteModal(lead)}
                    style={[styles.btnOutline, { borderColor: colors.border.default }]}
                  >
                    <Text style={[styles.btnOutlineText, { color: colors.text.primary }]}>
                      Note / Convert
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={selectedLead !== null} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
              Update {selectedLead?.registrationNumber} · {selectedLead?.submodule}
            </Text>
            <Text style={[styles.cardSub, { color: colors.text.secondary, marginBottom: 8 }]}>
              Add customer remarks or mark immediate SA Convert (Confirmed)
            </Text>
            <TextInput
              value={draftNote}
              onChangeText={setDraftNote}
              multiline
              placeholder="Customer interest or callback notes..."
              placeholderTextColor={colors.text.tertiary}
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light }]}
            />
            <View style={[styles.actionRow, { borderTopWidth: 0, paddingTop: 4 }]}>
              <Pressable onPress={() => setSelectedLead(null)} style={styles.modalCancel}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => handleSaveNote()}
                style={[styles.btnOutline, { borderColor: colors.brand.primary }]}
              >
                <Text style={[styles.btnOutlineText, { color: colors.brand.primary }]}>Save Note</Text>
              </Pressable>
              <Pressable
                onPress={() => handleSaveNote('Confirmed')}
                style={[styles.btnSolid, { backgroundColor: '#059669' }]}
              >
                <Text style={styles.btnSolidText}>Mark Convert</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSub: { fontSize: 12, marginTop: 2 },
  newCheckBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  newCheckBtnText: { fontSize: 11, fontWeight: '600' },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  kpiRow: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  kpiBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  kpiLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  kpiValue: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 10 },
  chipScroll: { marginBottom: Spacing.md },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 11, fontWeight: '700' },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  metaTag: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 3 },
  metaTagText: { fontSize: 11, fontWeight: '600' },
  revText: { marginLeft: 'auto', fontSize: 13, fontWeight: '800' },
  notePreview: { fontSize: 12, marginTop: 4, fontStyle: 'italic' },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
  },
  btnOutline: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  btnOutlineText: { fontSize: 12, fontWeight: '700' },
  btnSolid: {
    flex: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: 8,
    alignItems: 'center',
  },
  btnSolidText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.55)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  modalCancel: { justifyContent: 'center', paddingHorizontal: 10 },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    minHeight: 72,
    fontSize: 13,
    textAlignVertical: 'top',
    marginBottom: Spacing.sm,
  },
});
