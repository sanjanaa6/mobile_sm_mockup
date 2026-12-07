import {
  ActionButton,
  BottomSheetModal,
  CardSurface,
  FilterChip,
  ScreenHeader,
  SearchField,
  StatusPill,
  type PillTone,
} from '@/components/ui/MobilePrimitives';
import {
  createSavedView,
  deleteSavedView,
  type LeadStatusKey,
  type RecommendationFilter,
  type SubmoduleName,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type LeadDateFilter = 'all' | 'today' | 'yesterday' | '7d';

const LEAD_DATE_OPTIONS: { key: LeadDateFilter; label: string }[] = [
  { key: 'all', label: 'All Dates' },
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: '7d', label: 'Last 7 Days' },
];

const formatINR = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const STATUS_CARDS: {
  key: LeadStatusKey | '';
  label: string;
  accent: string;
}[] = [
  { key: '', label: 'Leads Generated', accent: '#4F46E5' },
  { key: 'Qualified', label: 'Qualified', accent: '#DC2626' },
  { key: 'Follow Up', label: 'Follow Up', accent: '#D97706' },
  { key: 'Confirmed', label: 'Confirmed', accent: '#2563EB' },
  { key: 'Converted', label: 'Converted', accent: '#059669' },
  { key: 'Lead Lost', label: 'Lead Lost', accent: '#E11D48' },
  { key: 'Closed', label: 'Closed', accent: '#64748B' },
];

const pillTone = (s: LeadStatusKey): PillTone => {
  if (s === 'Qualified') return 'red';
  if (s === 'Follow Up') return 'orange';
  if (s === 'Confirmed') return 'emerald';
  if (s === 'Converted') return 'teal';
  if (s === 'Cold') return 'blue';
  if (s === 'Out of Reach') return 'indigo';
  if (s === 'Lead Lost' || s === 'Closed') return 'rose';
  return 'neutral';
};

export function AllLeadsScreen() {
  const router = useRouter();
  const {
    store,
    capabilities,
    leads: scopedLeads,
    branches: scopedBranches,
    submodules: scopedSubmodules,
    reportingDescendants,
    scopeTitle,
    isSuperAdmin,
    isFixedSubmoduleOnly,
    isAssignedOnly,
  } = useAdminScope();

  const [activeViewId, setActiveViewId] = useState('v-all');
  const [dateFilter, setDateFilter] = useState<LeadDateFilter>('all');
  const [status, setStatus] = useState<LeadStatusKey | ''>('');
  const [branchId, setBranchId] = useState<number>(0);
  const [submodule, setSubmodule] = useState<SubmoduleName | ''>('');
  const [recommendation, setRecommendation] = useState<RecommendationFilter>('all');
  const [insuranceProtect, setInsuranceProtect] = useState<'all' | 'Toyota Protect' | 'Non Toyota Protect'>('all');
  const [dentSeverity, setDentSeverity] = useState<'all' | 'Major' | 'Medium' | 'Minor'>('all');
  const [search, setSearch] = useState('');
  const [clickedIds, setClickedIds] = useState<Set<number>>(new Set());

  const [filterOpen, setFilterOpen] = useState(false);
  const [saveViewOpen, setSaveViewOpen] = useState(false);
  const [viewName, setViewName] = useState('');

  const scopedSubSet = useMemo(() => new Set(scopedSubmodules.map((s) => s.name)), [scopedSubmodules]);
  const effectiveSubmodule: SubmoduleName | '' =
    isFixedSubmoduleOnly && scopedSubmodules.length === 1
      ? scopedSubmodules[0].name
      : submodule && scopedSubSet.has(submodule)
        ? submodule
        : '';

  const visibleSavedViews = useMemo(
    () => store.savedViews.filter((v) => !v.submodule || scopedSubSet.has(v.submodule)),
    [store.savedViews, scopedSubSet],
  );

  const applyView = (viewId: string) => {
    setActiveViewId(viewId);
    const v = visibleSavedViews.find((x) => x.id === viewId);
    if (!v) return;
    setStatus(v.status);
    setSubmodule(isFixedSubmoduleOnly ? '' : v.submodule);
    setRecommendation(v.recommendation);
  };

  const resetAll = () => {
    setActiveViewId('v-all');
    setDateFilter('all');
    setStatus('');
    setBranchId(0);
    setSubmodule('');
    setRecommendation('all');
    setInsuranceProtect('all');
    setDentSeverity('all');
    setSearch('');
  };

  const hasFilters = Boolean(
    dateFilter !== 'all' ||
      status ||
      branchId ||
      (!isFixedSubmoduleOnly && submodule) ||
      recommendation !== 'all' ||
      insuranceProtect !== 'all' ||
      dentSeverity !== 'all' ||
      search.trim(),
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = { '': scopedLeads.length };
    for (const st of STATUS_CARDS) {
      if (st.key) {
        map[st.key] = scopedLeads.filter((l) => l.status === st.key).length;
      }
    }
    return map;
  }, [scopedLeads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedLeads.filter((l) => {
      const ca = l.createdAt.toLowerCase();
      if (dateFilter === 'today' && !ca.includes('today') && !ca.includes('just now')) return false;
      if (dateFilter === 'yesterday' && !ca.includes('yesterday')) return false;
      if (status && l.status !== status) return false;
      if (branchId && l.branchId !== branchId) return false;
      if (effectiveSubmodule && l.submodule !== effectiveSubmodule) return false;
      if (recommendation !== 'all' && l.recommendationType !== recommendation) return false;
      if (
        effectiveSubmodule === 'Insurance' &&
        insuranceProtect !== 'all' &&
        l.submoduleDetails['Insurance Protect'] !== insuranceProtect
      ) {
        return false;
      }
      if (
        effectiveSubmodule === 'Dent' &&
        dentSeverity !== 'all' &&
        l.submoduleDetails['Max Severity'] !== dentSeverity
      ) {
        return false;
      }
      if (q) {
        const hay = `${l.registrationNumber} ${l.customerName} ${l.model} ${l.submodule} ${l.createdBy}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    scopedLeads,
    dateFilter,
    status,
    branchId,
    effectiveSubmodule,
    recommendation,
    insuranceProtect,
    dentSeverity,
    search,
  ]);

  const handleOpenLead = (leadId: number) => {
    setClickedIds((prev) => new Set([...prev, leadId]));
    router.push({ pathname: '/superadmin/lead-details', params: { id: String(leadId) } } as any);
  };

  const handleCreateView = () => {
    if (!viewName.trim()) return;
    createSavedView({
      name: viewName.trim(),
      status,
      submodule: effectiveSubmodule,
      recommendation,
    });
    setViewName('');
    setSaveViewOpen(false);
  };

  if (!capabilities.screens.leads) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Leads Restricted" subtitle="Access not enabled for this role" />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              You do not have permission to view Leads.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={`All Leads (${filtered.length})`}
        subtitle={
          isSuperAdmin
            ? 'Filter, inspect saved views, or open lead details'
            : isAssignedOnly
              ? `Assigned Leads · ${scopeTitle}`
              : `Scoped Leads · ${scopeTitle}`
        }
        bottomSlot={
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll}>
            {LEAD_DATE_OPTIONS.map((d) => (
              <FilterChip
                key={d.key}
                label={d.label}
                active={dateFilter === d.key}
                onPress={() => setDateFilter(d.key)}
              />
            ))}
          </ScrollView>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Clean White Summary Cards with subtle top indicator bar */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll}>
          {STATUS_CARDS.map((card) => {
            const active = status === card.key;
            return (
              <Pressable
                key={card.label}
                onPress={() => setStatus(active && card.key !== '' ? '' : card.key)}
                style={[
                  styles.aggCard,
                  { borderTopWidth: 2.5, borderTopColor: card.accent },
                  active && styles.aggCardActive,
                ]}
              >
                <Text style={[styles.aggCount, active && { color: FEColors.primaryHover }]}>
                  {counts[card.key] ?? 0}
                </Text>
                <Text style={[styles.aggLabel, active && { color: FEColors.primary }]}>
                  {card.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Saved Views Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll}>
          {visibleSavedViews.map((v) => (
            <View key={v.id} style={styles.viewChipWrap}>
              <FilterChip
                label={v.name}
                active={activeViewId === v.id}
                onPress={() => applyView(v.id)}
              />
              {v.id !== 'v-all' ? (
                <Pressable
                  onPress={() => {
                    deleteSavedView(v.id);
                    if (activeViewId === v.id) resetAll();
                  }}
                  style={styles.delViewBtn}
                  hitSlop={6}
                >
                  <Ionicons name="close" size={11} color={FEColors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          ))}
          <Pressable onPress={() => setSaveViewOpen(true)} style={styles.addViewBtn}>
            <Ionicons name="add" size={14} color={FEColors.textPrimary} />
            <Text style={styles.addViewText}>Save View</Text>
          </Pressable>
        </ScrollView>

        {/* Search + Filter & Reset */}
        <SearchField
          value={search}
          onChangeText={setSearch}
          placeholder="Search vehicle number or customer name..."
        />

        <View style={styles.toolbarRow}>
          <ActionButton
            label="Filters"
            icon="options-outline"
            variant="outline"
            onPress={() => setFilterOpen(true)}
            style={{ flex: 1 }}
          />
          {reportingDescendants.length > 0 ? (
            <StatusPill
              label={`${reportingDescendants.length} Reporting SA${reportingDescendants.length === 1 ? '' : 's'}`}
              tone="indigo"
            />
          ) : null}
          {hasFilters ? (
            <ActionButton
              label="Reset"
              icon="refresh-outline"
              variant="danger"
              onPress={resetAll}
            />
          ) : null}
        </View>

        {/* Lead List */}
        {filtered.length === 0 ? (
          <CardSurface>
            <Text style={styles.emptyText}>No leads match the current filters.</Text>
          </CardSurface>
        ) : (
          filtered.map((lead) => {
            const visited = clickedIds.has(lead.id);
            return (
              <Pressable key={lead.id} onPress={() => handleOpenLead(lead.id)}>
                <CardSurface style={[styles.leadCard, visited && styles.leadCardVisited]}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.leadTitle}>
                        {lead.registrationNumber} · {lead.model}
                      </Text>
                      <Text style={styles.leadSub}>
                        #{lead.id} · {lead.customerName} ({lead.customerPhone})
                      </Text>
                    </View>
                    <StatusPill label={lead.status} tone={pillTone(lead.status)} />
                  </View>

                  <View style={styles.metaRow}>
                    <StatusPill label={lead.submodule} tone="neutral" />
                    <StatusPill label={lead.recommendationType} tone="neutral" />
                    <Text style={styles.branchText} numberOfLines={1}>
                      {lead.branchName.replace('Nandi Toyota ', '')}
                    </Text>
                  </View>

                  <View style={[styles.rowBetween, styles.cardFooter]}>
                    <Text style={styles.sourceText}>
                      {lead.createdByRole}: {lead.createdBy}
                      {lead.assignedPic ? ` -> ${lead.assignedPic}` : ''}
                    </Text>
                    <Text
                      style={[
                        styles.revText,
                        lead.revenueGenerated ? { color: FEColors.successText } : undefined,
                      ]}
                    >
                      {lead.revenueGenerated
                        ? formatINR(lead.revenueGenerated)
                        : `Est. ${formatINR(lead.potentialRevenue)}`}
                    </Text>
                  </View>
                </CardSurface>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      {/* Filter Bottom Sheet */}
      <BottomSheetModal
        visible={filterOpen}
        title="Filter Leads"
        onClose={() => setFilterOpen(false)}
      >
        {scopedBranches.length > 1 ? (
          <>
            <Text style={styles.filterHeading}>Branch</Text>
            <View style={styles.wrapRow}>
              <FilterChip label="All" active={branchId === 0} onPress={() => setBranchId(0)} />
              {scopedBranches.map((b) => (
                <FilterChip
                  key={b.id}
                  label={b.name.replace('Nandi Toyota ', '')}
                  active={branchId === b.id}
                  onPress={() => setBranchId(b.id)}
                />
              ))}
            </View>
          </>
        ) : null}

        {scopedSubmodules.length > 1 && !isFixedSubmoduleOnly ? (
          <>
            <Text style={styles.filterHeading}>Submodule</Text>
            <View style={styles.wrapRow}>
              <FilterChip
                label="All"
                active={submodule === ''}
                onPress={() => {
                  setSubmodule('');
                  setInsuranceProtect('all');
                  setDentSeverity('all');
                }}
              />
              {scopedSubmodules.map((sm) => (
                <FilterChip
                  key={sm.id}
                  label={sm.name}
                  active={submodule === sm.name}
                  onPress={() => {
                    setSubmodule(sm.name);
                    if (sm.name !== 'Insurance') setInsuranceProtect('all');
                    if (sm.name !== 'Dent') setDentSeverity('all');
                  }}
                />
              ))}
            </View>
          </>
        ) : null}

        {effectiveSubmodule === 'Insurance' ? (
          <>
            <Text style={styles.filterHeading}>Insurance Protect</Text>
            <View style={styles.wrapRow}>
              {(['all', 'Toyota Protect', 'Non Toyota Protect'] as const).map((prot) => (
                <FilterChip
                  key={prot}
                  label={prot === 'all' ? 'All' : prot}
                  active={insuranceProtect === prot}
                  onPress={() => setInsuranceProtect(prot)}
                />
              ))}
            </View>
          </>
        ) : null}

        {effectiveSubmodule === 'Dent' ? (
          <>
            <Text style={styles.filterHeading}>Dent Severity</Text>
            <View style={styles.wrapRow}>
              {(['all', 'Major', 'Medium', 'Minor'] as const).map((sev) => (
                <FilterChip
                  key={sev}
                  label={sev === 'all' ? 'All' : sev}
                  active={dentSeverity === sev}
                  onPress={() => setDentSeverity(sev)}
                />
              ))}
            </View>
          </>
        ) : null}

        {effectiveSubmodule === 'Insurance' ? (
          <>
            <Text style={styles.filterHeading}>Recommendation</Text>
            <View style={styles.wrapRow}>
              {(['all', 'Live', 'Backdated'] as const).map((r) => (
                <FilterChip
                  key={r}
                  label={r === 'all' ? 'All' : r}
                  active={recommendation === r}
                  onPress={() => setRecommendation(r)}
                />
              ))}
            </View>
          </>
        ) : null}

        <ActionButton
          label="Apply Filters"
          onPress={() => setFilterOpen(false)}
          style={{ marginTop: 14, marginBottom: 16 }}
        />
      </BottomSheetModal>

      {/* Save View Modal */}
      <BottomSheetModal
        visible={saveViewOpen}
        title="Save Custom Filter View"
        subtitle="Saves current status, submodule & recommendation filters"
        onClose={() => setSaveViewOpen(false)}
      >
        <TextInput
          value={viewName}
          onChangeText={setViewName}
          placeholder="View name (e.g., Hosur Road Pending)"
          placeholderTextColor={FEColors.textSubtle}
          style={styles.input}
        />
        <ActionButton
          label="Save View"
          onPress={handleCreateView}
          style={{ marginTop: 12, marginBottom: 16 }}
        />
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FEColors.background },
  scroll: { padding: FESpacing.lg, paddingBottom: 32, gap: 10 },
  rowScroll: { flexGrow: 0 },
  aggCard: {
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    minWidth: 104,
  },
  aggCardActive: { backgroundColor: FEColors.primarySoftBg, borderColor: FEColors.primarySoftBorder },
  aggCount: { fontSize: 16, fontWeight: '800', color: FEColors.textPrimary },
  aggLabel: { fontSize: 11, fontWeight: '600', color: FEColors.textMuted, marginTop: 1 },
  viewChipWrap: { flexDirection: 'row', alignItems: 'center', marginRight: 2 },
  delViewBtn: { marginLeft: -4, marginRight: 6, padding: 3 },
  addViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: FEColors.borderStrong,
    borderRadius: FERadius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: FEColors.surface,
  },
  addViewText: { fontSize: 11, fontWeight: '600', color: FEColors.textPrimary },
  toolbarRow: { flexDirection: 'row', gap: 8 },
  emptyText: { fontSize: 13, color: FEColors.textMuted, textAlign: 'center', paddingVertical: 14 },
  leadCard: { gap: 8 },
  leadCardVisited: { borderLeftWidth: 3, borderLeftColor: FEColors.primary },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  leadTitle: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  leadSub: { fontSize: 12, color: FEColors.textMuted, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  branchText: { fontSize: 11, color: FEColors.textMuted, marginLeft: 'auto' },
  cardFooter: { borderTopWidth: 1, borderTopColor: FEColors.border, paddingTop: 8 },
  sourceText: { fontSize: 11, color: FEColors.textSecondary },
  revText: { fontSize: 13, fontWeight: '700', color: FEColors.textPrimary },
  filterHeading: { fontSize: 12, fontWeight: '700', color: FEColors.textSecondary, marginTop: 10, marginBottom: 6 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  input: {
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: FEColors.textPrimary,
  },
});
