import {
  addMockCoachingNote,
  useMobileMockStore,
  type MockSaPerformanceBand,
  type MockSaPerformanceItem,
} from '@/data/mobileMockStore';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type TlPeriodKey = 'today' | 'week' | 'month' | 'quarter';
type TlSubTab = 'team' | 'analytics' | 'leads';

const PERIOD_OPTIONS: Array<{ key: TlPeriodKey; label: string; factor: number }> = [
  { key: 'today', label: 'Today', factor: 0.12 },
  { key: 'week', label: 'This Week', factor: 0.35 },
  { key: 'month', label: 'This Month', factor: 1 },
  { key: 'quarter', label: 'Quarter', factor: 2.7 },
];

const BAND_COLORS: Record<MockSaPerformanceBand, { bg: string; text: string }> = {
  'Top Performer': { bg: '#D1FAE5', text: '#047857' },
  'On Track': { bg: '#E0F2FE', text: '#0369A1' },
  'Needs Coaching': { bg: '#FEF3C7', text: '#92400E' },
};

const LEAD_STATUS_BADGES: Record<string, { bg: string; text: string }> = {
  Qualified: { bg: '#E0E7FF', text: '#3730A3' },
  Hot: { bg: '#FEE2E2', text: '#991B1B' },
  'Follow Up': { bg: '#FEF3C7', text: '#92400E' },
  Confirmed: { bg: '#DBEAFE', text: '#1E40AF' },
  Converted: { bg: '#D1FAE5', text: '#047857' },
  'Out of Reach': { bg: '#F3F4F6', text: '#4B5563' },
  Cold: { bg: '#E5E7EB', text: '#374151' },
};

const formatINR = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;

export function TeamLeadScreen() {
  const { colors } = useAppTheme();
  const { user } = useAuth();
  const snap = useMobileMockStore();

  const tlUserId = user?.userId ?? 355;
  const branchId = user?.branchId || 1;
  const branchName = user?.branchName || 'Nandi Toyota Hosur Road';

  const [subTab, setSubTab] = useState<TlSubTab>('team');
  const [period, setPeriod] = useState<TlPeriodKey>('month');
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('All');
  const [bandFilter, setBandFilter] = useState<string>('All');
  const [expandedSaId, setExpandedSaId] = useState<number | null>(21);
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [leadSaFilter, setLeadSaFilter] = useState<number>(0);

  const periodFactor = PERIOD_OPTIONS.find((p) => p.key === period)?.factor ?? 1;

  // Map reporting Service Advisors in this single branch (respecting orgUsers updates from SuperAdmin Onboarding)
  const branchSas = useMemo<MockSaPerformanceItem[]>(() => {
    const orgReportingSas = snap.orgUsers.filter(
      (u) =>
        u.roleId === 14 &&
        u.branchIds.includes(branchId) &&
        (u.reportingToId === tlUserId || u.reportingToId === null),
    );
    const byId = new Map(snap.saTeam.map((s) => [s.userId, s]));

    const combined: MockSaPerformanceItem[] = [];
    for (const ou of orgReportingSas) {
      const existing = byId.get(ou.userId);
      if (existing) {
        combined.push(existing);
      } else {
        combined.push({
          userId: ou.userId,
          empId: ou.empId,
          name: ou.name,
          branchId,
          branchName,
          generatedLeads: 4,
          qualifiedLeads: 3,
          convertedLeads: 1,
          qualifiedRevenue: 42000,
          generatedRevenue: 18500,
          incentiveAccrued: 450,
          performanceBand: 'On Track',
          lastActivity: 'Newly onboarded',
          modules: [{ name: 'Insurance', generated: 4, qualified: 3, converted: 1, revenue: 18500 }],
          coachingNotes: [],
        });
      }
    }
    return combined.length > 0 ? combined : snap.saTeam.filter((s) => s.branchId === branchId);
  }, [snap.orgUsers, snap.saTeam, tlUserId, branchId, branchName]);

  const scaledSas = useMemo(() => {
    const scale = (v: number) => (period === 'month' ? v : Math.max(0, Math.round(v * periodFactor)));
    return branchSas.map((sa) => {
      const scopedMod = moduleFilter === 'All' ? null : sa.modules.find((m) => m.name === moduleFilter);
      const baseGen = scopedMod ? scopedMod.generated : sa.generatedLeads;
      const baseQual = scopedMod ? scopedMod.qualified : sa.qualifiedLeads;
      const baseConv = scopedMod ? scopedMod.converted : sa.convertedLeads;
      const baseGenRev = scopedMod ? scopedMod.revenue : sa.generatedRevenue;
      const baseQualRev = scopedMod ? Math.round(scopedMod.revenue * 1.45) : sa.qualifiedRevenue;

      const generatedLeads = scale(baseGen);
      const qualifiedLeads = scale(baseQual);
      const convertedLeads = scale(baseConv);
      const generatedRevenue = scale(baseGenRev);
      const qualifiedRevenue = scale(baseQualRev);
      const incentiveAccrued = scale(sa.incentiveAccrued);

      const qualRate = generatedLeads > 0 ? Math.round((qualifiedLeads / generatedLeads) * 100) : 0;
      const convRate = qualifiedLeads > 0 ? Math.round((convertedLeads / qualifiedLeads) * 100) : 0;

      return {
        ...sa,
        generatedLeads,
        qualifiedLeads,
        convertedLeads,
        generatedRevenue,
        qualifiedRevenue,
        incentiveAccrued,
        qualRate,
        convRate,
      };
    });
  }, [branchSas, period, periodFactor, moduleFilter]);

  const filteredSas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scaledSas
      .filter((sa) => {
        if (bandFilter !== 'All' && sa.performanceBand !== bandFilter) return false;
        if (q) {
          const hay = `${sa.name} ${sa.empId} ${sa.lastActivity}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.generatedRevenue - a.generatedRevenue);
  }, [scaledSas, search, bandFilter]);

  const totals = useMemo(() => {
    const gen = scaledSas.reduce((s, r) => s + r.generatedLeads, 0);
    const qual = scaledSas.reduce((s, r) => s + r.qualifiedLeads, 0);
    const conv = scaledSas.reduce((s, r) => s + r.convertedLeads, 0);
    const genRev = scaledSas.reduce((s, r) => s + r.generatedRevenue, 0);
    const qualRev = scaledSas.reduce((s, r) => s + r.qualifiedRevenue, 0);
    const incentives = scaledSas.reduce((s, r) => s + r.incentiveAccrued, 0);
    return {
      saCount: scaledSas.length,
      gen,
      qual,
      conv,
      genRev,
      qualRev,
      incentives,
      qualRate: gen > 0 ? Math.round((qual / gen) * 100) : 0,
      convRate: qual > 0 ? Math.round((conv / qual) * 100) : 0,
    };
  }, [scaledSas]);

  const moduleBreakdown = useMemo(() => {
    const map = new Map<string, { revenue: number; converted: number; color: string }>();
    for (const m of snap.moduleRates) {
      map.set(m.name, { revenue: 0, converted: 0, color: m.color });
    }
    for (const sa of branchSas) {
      for (const m of sa.modules) {
        const cur = map.get(m.name);
        if (!cur) continue;
        cur.revenue += Math.round(m.revenue * periodFactor);
        cur.converted += Math.round(m.converted * periodFactor);
      }
    }
    const entries = Array.from(map.entries()).map(([name, val]) => ({ name, ...val }));
    const maxRev = Math.max(1, ...entries.map((e) => e.revenue));
    return entries.map((e) => ({ ...e, pct: Math.round((e.revenue / maxRev) * 100) }));
  }, [branchSas, snap.moduleRates, periodFactor]);

  const maxFunnelVal = Math.max(1, ...filteredSas.map((s) => s.generatedLeads));

  const reportingIds = new Set(branchSas.map((s) => s.userId));
  const teamLeads = useMemo(() => {
    return snap.leads.filter((l) => {
      if (l.branchId !== branchId && !reportingIds.has(l.createdById)) return false;
      if (leadSaFilter && l.createdById !== leadSaFilter) return false;
      return true;
    });
  }, [snap.leads, branchId, reportingIds, leadSaFilter]);

  const handleAddNote = (saUserId: number) => {
    const text = noteDrafts[saUserId] ?? '';
    if (!text.trim()) return;
    addMockCoachingNote(saUserId, text);
    setNoteDrafts((prev) => ({ ...prev, [saUserId]: '' }));
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Single-Branch Strip & Sub-Tabs */}
      <View style={[styles.subNavWrap, { backgroundColor: colors.background.card, borderBottomColor: colors.border.light }]}>
        <View style={styles.branchBar}>
          <View style={[styles.branchPill, { backgroundColor: colors.background.tertiary, borderColor: colors.border.light }]}>
            <Ionicons name="business" size={12} color={colors.text.primary} />
            <Text style={[styles.branchPillText, { color: colors.text.primary }]}>{branchName}</Text>
          </View>
          <Text style={[styles.scopeHint, { color: colors.text.secondary }]}>
            {totals.saCount} Reporting SAs
          </Text>
        </View>

        <View style={styles.subTabRow}>
          {[
            { id: 'team' as TlSubTab, label: 'SA Performance' },
            { id: 'analytics' as TlSubTab, label: 'Funnel & Charts' },
            { id: 'leads' as TlSubTab, label: `Team Leads (${teamLeads.length})` },
          ].map((t) => {
            const active = subTab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => setSubTab(t.id)}
                style={[
                  styles.subTabChip,
                  {
                    backgroundColor: active ? colors.brand.primary : colors.background.tertiary,
                  },
                ]}
              >
                <Text style={[styles.subTabText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Period Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
          {PERIOD_OPTIONS.map((p) => {
            const active = period === p.key;
            return (
              <Pressable
                key={p.key}
                onPress={() => setPeriod(p.key)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.brand.primary : colors.background.card,
                    borderColor: active ? colors.brand.primary : colors.border.light,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {subTab === 'team' && (
          <>
            {/* Top KPI Cards matching web TlSaPerformancePage */}
            <View style={[styles.heroCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Text style={[styles.heroLabel, { color: colors.text.secondary }]}>BRANCH REVENUE GENERATED</Text>
              <Text style={[styles.heroValue, { color: colors.text.primary }]}>{formatINR(totals.genRev)}</Text>
              <Text style={[styles.heroSub, { color: colors.text.secondary }]}>
                Qualified Pipeline: {formatINR(totals.qualRev)} · SA Incentives: {formatINR(totals.incentives)}
              </Text>
            </View>

            <View style={styles.kpiGrid}>
              <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>GENERATED</Text>
                <Text style={[styles.kpiValue, { color: colors.text.primary }]}>{totals.gen}</Text>
                <Text style={[styles.kpiMeta, { color: colors.text.tertiary }]}>{totals.saCount} SAs</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>QUALIFIED</Text>
                <Text style={[styles.kpiValue, { color: '#4F46E5' }]}>{totals.qual}</Text>
                <Text style={[styles.kpiMeta, { color: '#4F46E5' }]}>{totals.qualRate}% rate</Text>
              </View>
              <View style={[styles.kpiBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.kpiLabel, { color: colors.text.secondary }]}>CONVERTED</Text>
                <Text style={[styles.kpiValue, { color: '#059669' }]}>{totals.conv}</Text>
                <Text style={[styles.kpiMeta, { color: '#059669' }]}>{totals.convRate}% of qual</Text>
              </View>
            </View>

            {/* Search + Module & Performance Band Filters */}
            <View style={[styles.searchBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Ionicons name="search" size={16} color={colors.text.tertiary} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search SA name, Emp ID, activity..."
                placeholderTextColor={colors.text.tertiary}
                style={[styles.searchInput, { color: colors.text.primary }]}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              {['All', ...snap.moduleRates.map((m) => m.name)].map((mod) => {
                const active = moduleFilter === mod;
                return (
                  <Pressable
                    key={mod}
                    onPress={() => setModuleFilter(mod)}
                    style={[
                      styles.chipSm,
                      {
                        backgroundColor: active ? colors.brand.primary : colors.background.card,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text style={[styles.chipSmText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                      {mod === 'All' ? 'All Modules' : mod}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              {(['All', 'Top Performer', 'On Track', 'Needs Coaching'] as const).map((band) => {
                const active = bandFilter === band;
                return (
                  <Pressable
                    key={band}
                    onPress={() => setBandFilter(band)}
                    style={[
                      styles.chipSm,
                      {
                        backgroundColor: active ? colors.brand.primary : colors.background.card,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text style={[styles.chipSmText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                      {band === 'All' ? 'All Performance' : band}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Reporting Service Advisors Accordion Cards */}
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
              Reporting Service Advisors ({filteredSas.length})
            </Text>

            {filteredSas.map((sa) => {
              const isOpen = expandedSaId === sa.userId;
              const bandStyle = BAND_COLORS[sa.performanceBand];
              const saLeads = snap.leads.filter((l) => l.createdById === sa.userId);

              return (
                <View
                  key={sa.userId}
                  style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
                >
                  <Pressable onPress={() => setExpandedSaId(isOpen ? null : sa.userId)}>
                    <View style={styles.rowBetween}>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{sa.name}</Text>
                          <View style={[styles.empTag, { backgroundColor: '#EEF2FF' }]}>
                            <Text style={styles.empTagText}>{sa.empId}</Text>
                          </View>
                        </View>
                        <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                          {sa.lastActivity}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <Text style={[styles.amountText, { color: '#059669' }]}>
                          {formatINR(sa.generatedRevenue)}
                        </Text>
                        <View style={[styles.pill, { backgroundColor: bandStyle.bg }]}>
                          <Text style={[styles.pillText, { color: bandStyle.text }]}>{sa.performanceBand}</Text>
                        </View>
                      </View>
                    </View>

                    <View style={[styles.saStatsStrip, { borderTopColor: colors.border.light }]}>
                      <Text style={[styles.saStatItem, { color: colors.text.secondary }]}>
                        Gen: <Text style={{ fontWeight: '700', color: colors.text.primary }}>{sa.generatedLeads}</Text>
                      </Text>
                      <Text style={[styles.saStatItem, { color: colors.text.secondary }]}>
                        Qual: <Text style={{ fontWeight: '700', color: '#4F46E5' }}>{sa.qualifiedLeads} ({sa.qualRate}%)</Text>
                      </Text>
                      <Text style={[styles.saStatItem, { color: colors.text.secondary }]}>
                        Conv: <Text style={{ fontWeight: '700', color: '#059669' }}>{sa.convertedLeads} ({sa.convRate}%)</Text>
                      </Text>
                      <Text style={[styles.saStatItem, { color: colors.brand.primary, fontWeight: '700' }]}>
                        {isOpen ? 'Hide ▲' : 'Details ▼'}
                      </Text>
                    </View>
                  </Pressable>

                  {isOpen && (
                    <View style={[styles.expandedWrap, { borderTopColor: colors.border.light }]}>
                      {/* Module Performance */}
                      <Text style={[styles.subSectionLabel, { color: colors.text.secondary }]}>
                        MODULE PERFORMANCE · INCENTIVE {formatINR(sa.incentiveAccrued)}
                      </Text>
                      <View style={styles.modGrid}>
                        {sa.modules.map((m) => (
                          <View
                            key={m.name}
                            style={[styles.modCard, { backgroundColor: colors.background.tertiary }]}
                          >
                            <View style={styles.rowBetween}>
                              <Text style={[styles.modName, { color: colors.text.primary }]}>{m.name}</Text>
                              <Text style={[styles.modRev, { color: '#059669' }]}>{formatINR(m.revenue)}</Text>
                            </View>
                            <Text style={[styles.modCounts, { color: colors.text.secondary }]}>
                              Gen {m.generated} · Qual {m.qualified} · Conv {m.converted}
                            </Text>
                          </View>
                        ))}
                      </View>

                      {/* SA Live Lead Activity */}
                      {saLeads.length > 0 && (
                        <>
                          <Text style={[styles.subSectionLabel, { color: colors.text.secondary, marginTop: 10 }]}>
                            RECENT LEAD ACTIVITY
                          </Text>
                          {saLeads.slice(0, 3).map((act) => {
                            const st = LEAD_STATUS_BADGES[act.status] ?? LEAD_STATUS_BADGES.Qualified;
                            return (
                              <View
                                key={act.id}
                                style={[styles.actRow, { backgroundColor: colors.background.tertiary }]}
                              >
                                <View style={{ flex: 1 }}>
                                  <Text style={[styles.actPlate, { color: colors.text.primary }]}>
                                    {act.registrationNumber} · {act.submodule}
                                  </Text>
                                  <Text style={[styles.actMeta, { color: colors.text.secondary }]}>
                                    {act.customerName} · {act.updatedAt}
                                  </Text>
                                </View>
                                <View style={{ alignItems: 'flex-end', gap: 2 }}>
                                  <View style={[styles.pillSm, { backgroundColor: st.bg }]}>
                                    <Text style={[styles.pillSmText, { color: st.text }]}>{act.status}</Text>
                                  </View>
                                  <Text style={[styles.actMeta, { color: '#059669', fontWeight: '700' }]}>
                                    {act.generatedRevenue > 0
                                      ? formatINR(act.generatedRevenue)
                                      : `Est. ${formatINR(act.potentialRevenue)}`}
                                  </Text>
                                </View>
                              </View>
                            );
                          })}
                        </>
                      )}

                      {/* TL Check-ins & Coaching Notes */}
                      <Text style={[styles.subSectionLabel, { color: colors.text.secondary, marginTop: 10 }]}>
                        TL CHECK-INS &amp; COACHING NOTES
                      </Text>
                      <View style={styles.noteInputRow}>
                        <TextInput
                          value={noteDrafts[sa.userId] ?? ''}
                          onChangeText={(txt) => setNoteDrafts((prev) => ({ ...prev, [sa.userId]: txt }))}
                          placeholder="Add coaching or review note..."
                          placeholderTextColor={colors.text.tertiary}
                          style={[
                            styles.noteInput,
                            { color: colors.text.primary, borderColor: colors.border.light },
                          ]}
                        />
                        <Pressable
                          onPress={() => handleAddNote(sa.userId)}
                          style={[styles.noteAddBtn, { backgroundColor: colors.brand.primary }]}
                        >
                          <Text style={styles.noteAddBtnText}>Add</Text>
                        </Pressable>
                      </View>
                      {sa.coachingNotes.length === 0 ? (
                        <Text style={[styles.cardSub, { color: colors.text.tertiary }]}>
                          No coaching notes yet.
                        </Text>
                      ) : (
                        sa.coachingNotes.map((n) => (
                          <View
                            key={n.id}
                            style={[styles.noteCard, { backgroundColor: colors.background.tertiary }]}
                          >
                            <Text style={[styles.noteText, { color: colors.text.primary }]}>{n.note}</Text>
                            <Text style={[styles.noteTime, { color: colors.text.tertiary }]}>
                              {n.author} · {n.createdAt}
                            </Text>
                          </View>
                        ))
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}

        {subTab === 'analytics' && (
          <>
            <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Text style={[styles.cardTitle, { color: colors.text.primary, marginBottom: 4 }]}>
                SA Funnel Comparison
              </Text>
              <Text style={[styles.cardSub, { color: colors.text.secondary, marginBottom: 12 }]}>
                Generated vs Qualified vs Converted leads per SA
              </Text>
              {scaledSas.map((sa) => (
                <View key={sa.userId} style={{ marginBottom: 12 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.modName, { color: colors.text.primary }]}>{sa.name}</Text>
                    <Text style={[styles.modCounts, { color: colors.text.secondary }]}>
                      G:{sa.generatedLeads} · Q:{sa.qualifiedLeads} · C:{sa.convertedLeads}
                    </Text>
                  </View>
                  <View style={[styles.track, { backgroundColor: colors.background.tertiary, marginTop: 4 }]}>
                    <View
                      style={[
                        styles.trackFill,
                        { width: `${Math.round((sa.generatedLeads / maxFunnelVal) * 100)}%`, backgroundColor: '#94A3B8' },
                      ]}
                    />
                  </View>
                  <View style={[styles.track, { backgroundColor: colors.background.tertiary, marginTop: 3 }]}>
                    <View
                      style={[
                        styles.trackFill,
                        { width: `${Math.round((sa.qualifiedLeads / maxFunnelVal) * 100)}%`, backgroundColor: '#6366F1' },
                      ]}
                    />
                  </View>
                  <View style={[styles.track, { backgroundColor: colors.background.tertiary, marginTop: 3 }]}>
                    <View
                      style={[
                        styles.trackFill,
                        { width: `${Math.round((sa.convertedLeads / maxFunnelVal) * 100)}%`, backgroundColor: '#10B981' },
                      ]}
                    />
                  </View>
                </View>
              ))}
              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#94A3B8' }]} />
                  <Text style={[styles.legendText, { color: colors.text.secondary }]}>Generated</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#6366F1' }]} />
                  <Text style={[styles.legendText, { color: colors.text.secondary }]}>Qualified</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#10B981' }]} />
                  <Text style={[styles.legendText, { color: colors.text.secondary }]}>Converted</Text>
                </View>
              </View>
            </View>

            <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Text style={[styles.cardTitle, { color: colors.text.primary, marginBottom: 4 }]}>
                Revenue Generated by Module
              </Text>
              <Text style={[styles.cardSub, { color: colors.text.secondary, marginBottom: 12 }]}>
                Converted revenue across modules in {branchName}
              </Text>
              {moduleBreakdown.map((m) => (
                <View key={m.name} style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.modName, { color: colors.text.primary }]}>
                      {m.name} ({m.converted} conv)
                    </Text>
                    <Text style={[styles.modRev, { color: colors.text.primary }]}>
                      {formatINR(m.revenue)}
                    </Text>
                  </View>
                  <View style={[styles.trackLg, { backgroundColor: colors.background.tertiary, marginTop: 4 }]}>
                    <View
                      style={[
                        styles.trackFillLg,
                        { width: `${m.pct}%`, backgroundColor: m.color },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

        {subTab === 'leads' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              <Pressable
                onPress={() => setLeadSaFilter(0)}
                style={[
                  styles.chipSm,
                  {
                    backgroundColor: leadSaFilter === 0 ? colors.brand.primary : colors.background.card,
                    borderColor: leadSaFilter === 0 ? colors.brand.primary : colors.border.light,
                  },
                ]}
              >
                <Text style={[styles.chipSmText, { color: leadSaFilter === 0 ? '#FFFFFF' : colors.text.primary }]}>
                  All Team SAs
                </Text>
              </Pressable>
              {branchSas.map((sa) => {
                const active = leadSaFilter === sa.userId;
                return (
                  <Pressable
                    key={sa.userId}
                    onPress={() => setLeadSaFilter(sa.userId)}
                    style={[
                      styles.chipSm,
                      {
                        backgroundColor: active ? colors.brand.primary : colors.background.card,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text style={[styles.chipSmText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                      {sa.name.split(' ')[0]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {teamLeads.map((lead) => {
              const st = LEAD_STATUS_BADGES[lead.status] ?? LEAD_STATUS_BADGES.Qualified;
              return (
                <View
                  key={lead.id}
                  style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                        {lead.registrationNumber} · {lead.submodule}
                      </Text>
                      <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                        SA: {lead.createdByName} · {lead.customerName}
                      </Text>
                    </View>
                    <View style={[styles.pill, { backgroundColor: st.bg }]}>
                      <Text style={[styles.pillText, { color: st.text }]}>{lead.status}</Text>
                    </View>
                  </View>
                  <View style={[styles.rowBetween, { marginTop: 6 }]}>
                    <Text style={[styles.cardSub, { color: colors.text.tertiary }]}>
                      {lead.purposeOfVisit} · {lead.assignedPicName ? `PIC: ${lead.assignedPicName}` : 'Unassigned'}
                    </Text>
                    <Text style={[styles.amountText, { color: '#059669' }]}>
                      {lead.generatedRevenue > 0
                        ? formatINR(lead.generatedRevenue)
                        : `Est. ${formatINR(lead.potentialRevenue)}`}
                    </Text>
                  </View>
                </View>
              );
            })}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  subNavWrap: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    gap: 8,
  },
  branchBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  branchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  branchPillText: { fontSize: 11, fontWeight: '700' },
  scopeHint: { fontSize: 11, fontWeight: '600' },
  subTabRow: { flexDirection: 'row', gap: 6 },
  subTabChip: {
    flex: 1,
    borderRadius: BorderRadius.md,
    paddingVertical: 7,
    alignItems: 'center',
  },
  subTabText: { fontSize: 11, fontWeight: '700' },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  chipScroll: { marginBottom: Spacing.sm },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  chipText: { fontSize: 12, fontWeight: '600' },
  chipSm: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginRight: 6,
  },
  chipSmText: { fontSize: 11, fontWeight: '600' },
  heroCard: { borderRadius: BorderRadius.lg, borderWidth: 1, padding: Spacing.lg, marginBottom: Spacing.md },
  heroLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  heroValue: { fontSize: 26, fontWeight: '800', marginTop: 4 },
  heroSub: { fontSize: 11, marginTop: 4 },
  kpiGrid: { flexDirection: 'row', gap: 8, marginBottom: Spacing.md },
  kpiBox: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.sm,
  },
  kpiLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 0.4 },
  kpiValue: { fontSize: 17, fontWeight: '800', marginTop: 2 },
  kpiMeta: { fontSize: 10, fontWeight: '600', marginTop: 1 },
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
  sectionTitle: { fontSize: 14, fontWeight: '700', marginTop: 4, marginBottom: Spacing.sm },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  cardSub: { fontSize: 12, marginTop: 2 },
  empTag: { borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2 },
  empTagText: { fontSize: 10, fontWeight: '700', color: '#4338CA' },
  amountText: { fontSize: 14, fontWeight: '800' },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 10, fontWeight: '700' },
  saStatsStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
  },
  saStatItem: { fontSize: 11 },
  expandedWrap: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
  },
  subSectionLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4, marginBottom: 6 },
  modGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  modCard: {
    borderRadius: BorderRadius.md,
    padding: 8,
    minWidth: '47%',
    flexGrow: 1,
  },
  modName: { fontSize: 12, fontWeight: '700' },
  modRev: { fontSize: 12, fontWeight: '800' },
  modCounts: { fontSize: 11, marginTop: 2 },
  actRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: BorderRadius.md,
    padding: 8,
    marginBottom: 4,
  },
  actPlate: { fontSize: 12, fontWeight: '700' },
  actMeta: { fontSize: 11 },
  pillSm: { borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 },
  pillSmText: { fontSize: 10, fontWeight: '700' },
  noteInputRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  noteInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
  },
  noteAddBtn: {
    borderRadius: BorderRadius.md,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  noteAddBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  noteCard: { borderRadius: BorderRadius.md, padding: 8, marginBottom: 4 },
  noteText: { fontSize: 12 },
  noteTime: { fontSize: 10, marginTop: 2 },
  track: { height: 5, borderRadius: 999, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 999 },
  trackLg: { height: 8, borderRadius: 999, overflow: 'hidden' },
  trackFillLg: { height: '100%', borderRadius: 999 },
  legendRow: { flexDirection: 'row', gap: 14, marginTop: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { fontSize: 11, fontWeight: '600' },
});
