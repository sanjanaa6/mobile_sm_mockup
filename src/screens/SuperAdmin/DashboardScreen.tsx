import {
  BottomSheetModal,
  CardSurface,
  FilterChip,
  GradientCardSurface,
  ProgressBar,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import {
  type DatePreset,
  type RecommendationFilter,
  type SubmoduleName,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing, SUBMODULE_REVENUE_COLORS } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const DATE_PRESETS: { key: DatePreset; label: string; mult: number }[] = [
  { key: 'today', label: 'Today', mult: 0.14 },
  { key: '7d', label: 'Last 7 Days', mult: 0.36 },
  { key: 'month', label: 'This Month', mult: 1 },
  { key: 'last_month', label: 'Last Month', mult: 0.92 },
];

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

export function SuperAdminDashboardScreen() {
  const router = useRouter();
  const {
    isSuperAdmin,
    isSingleBranchOnly,
    isFixedSubmoduleOnly,
    isAssignedOnly,
    scopeTitle,
    liveRole,
    capabilities,
    branches: scopedBranches,
    submodules: scopedSubmodules,
    leads: scopedLeads,
    reportingDescendants,
  } = useAdminScope();
  const [datePreset, setDatePreset] = useState<DatePreset>('month');
  const [branchId, setBranchId] = useState<number>(0);
  const [submodule, setSubmodule] = useState<SubmoduleName | ''>('');
  const [recommendation, setRecommendation] = useState<RecommendationFilter>('all');
  const [pickerOpen, setPickerOpen] = useState<'branch' | 'submodule' | 'rec' | null>(null);

  const mult = DATE_PRESETS.find((d) => d.key === datePreset)?.mult ?? 1;

  const branchOptions = scopedBranches;
  const activeBranch =
    isSingleBranchOnly && scopedBranches.length === 1
      ? scopedBranches[0]
      : branchOptions.find((b) => b.id === branchId);
  const effectiveSubmodule: SubmoduleName | '' =
    isFixedSubmoduleOnly && scopedSubmodules.length === 1
      ? scopedSubmodules[0].name
      : submodule;

  const handleSelectBranch = (nextId: number) => {
    setBranchId(nextId);
    setSubmodule('');
    setRecommendation('all');
    setPickerOpen(null);
  };

  const handleSelectSubmodule = (nextSub: SubmoduleName | '') => {
    setSubmodule(nextSub);
    if (!nextSub) setRecommendation('all');
    setPickerOpen(null);
  };

  const metrics = useMemo(() => {
    const allowedSubSet = new Set(scopedSubmodules.map((s) => s.name));
    if (liveRole?.systemRole === 'Team Lead') {
      const teamLeads = scopedLeads.filter((l) => {
        if (activeBranch && l.branchId !== activeBranch.id) return false;
        if (effectiveSubmodule && l.submodule !== effectiveSubmodule) return false;
        if (recommendation !== 'all' && l.recommendationType !== recommendation) return false;
        return true;
      });
      const qualifiedRev = Math.round(
        teamLeads.reduce((sum, l) => sum + l.potentialRevenue, 0) * mult,
      );
      const totalRev = Math.round(
        teamLeads.reduce((sum, l) => sum + (l.revenueGenerated ?? 0), 0) * mult,
      );
      const saRev = totalRev;
      const backendRev = 0;
      const revProgress = qualifiedRev > 0 ? Math.min(100, Math.round((totalRev / qualifiedRev) * 100)) : 0;

      const coldLeads = teamLeads.filter((l) => l.status === 'Cold').length;
      const qualifiedLeads = teamLeads.length - coldLeads;
      const convertedLeads = teamLeads.filter((l) => l.status === 'Converted').length;
      const followUp = teamLeads.filter((l) => l.status === 'Follow Up').length;
      const outOfReach = teamLeads.filter((l) => l.status === 'Out of Reach').length;
      const confirmed = teamLeads.filter((l) => l.status === 'Confirmed').length;
      const leadLost = teamLeads.filter((l) => l.status === 'Lead Lost' || l.status === 'Closed').length;

      const visibleMods = scopedSubmodules.filter((sm) =>
        !effectiveSubmodule ? true : sm.name === effectiveSubmodule,
      );
      const modRows = visibleMods
        .map((sm) => {
          const rev = Math.round(
            teamLeads
              .filter((l) => l.submodule === sm.name)
              .reduce((sum, l) => sum + (l.revenueGenerated ?? 0), 0) * mult,
          );
          return { name: sm.name, rev };
        })
        .filter((m) => m.rev > 0 || visibleMods.length === 1);
      const maxModRev = Math.max(1, ...modRows.map((m) => m.rev));

      return {
        totalRev,
        qualifiedRev,
        saRev,
        backendRev,
        revProgress,
        totalLeads: teamLeads.length,
        coldLeads,
        qualifiedLeads,
        convertedLeads,
        followUp,
        outOfReach,
        confirmed,
        leadLost,
        modRows: modRows.map((m) => ({
          ...m,
          pct: Math.round((m.rev / maxModRev) * 100),
          color: SUBMODULE_REVENUE_COLORS[m.name] ?? FEColors.primary,
        })),
      };
    }

    const branches = activeBranch ? [activeBranch] : branchOptions;
    const subCountRatio = Math.max(1, scopedSubmodules.length) / 6;

    const assignedFactor = isAssignedOnly ? 0.55 : 1;
    const recFactor = recommendation === 'Live' ? 0.64 : recommendation === 'Backdated' ? 0.36 : 1;
    const subFactor = (effectiveSubmodule && scopedSubmodules.length > 1 ? 0.24 : subCountRatio) * assignedFactor;

    const qualifiedRev = Math.round(
      branches.reduce(
        (sum, b) =>
          sum +
          b.submodules
            .filter((sm) => allowedSubSet.has(sm.name) && (!effectiveSubmodule ? true : sm.name === effectiveSubmodule))
            .reduce((s2, sm) => s2 + sm.potentialRevenue, 0),
        0,
      ) *
        mult *
        recFactor *
        assignedFactor,
    );

    const totalRev = Math.round(
      branches.reduce((sum, b) => sum + b.generatedRevenue, 0) * mult * subFactor * recFactor,
    );
    const saRev = Math.round(totalRev * 0.42);
    const backendRev = Math.max(0, totalRev - saRev);
    const revProgress = qualifiedRev > 0 ? Math.min(100, Math.round((totalRev / qualifiedRev) * 100)) : 0;

    const qualifiedLeads = Math.max(
      1,
      Math.round(branches.reduce((s, b) => s + b.qualifiedLeads, 0) * mult * subFactor * recFactor),
    );
    const convertedLeads = Math.max(
      1,
      Math.round(branches.reduce((s, b) => s + b.convertedLeads, 0) * mult * subFactor * recFactor),
    );
    const totalLeads = Math.round(qualifiedLeads * 1.54);
    const coldLeads = Math.max(0, totalLeads - qualifiedLeads);

    const followUp = Math.round(qualifiedLeads * 0.34);
    const outOfReach = Math.round(qualifiedLeads * 0.19);
    const confirmed = Math.round(qualifiedLeads * 0.31);
    const leadLost = Math.max(0, qualifiedLeads - followUp - outOfReach - confirmed);

    const visibleMods = scopedSubmodules.filter((sm) =>
      !effectiveSubmodule ? true : sm.name === effectiveSubmodule,
    );
    const modRows = visibleMods.map((sm, idx) => {
      const share = visibleMods.length === 1 ? 1 : ([0.34, 0.24, 0.16, 0.12, 0.08, 0.06][idx] ?? 0.14);
      const rev = Math.round(totalRev * share);
      return { name: sm.name, rev };
    });
    const maxModRev = Math.max(1, ...modRows.map((m) => m.rev));

    return {
      totalRev,
      qualifiedRev,
      saRev,
      backendRev,
      revProgress,
      totalLeads,
      coldLeads,
      qualifiedLeads,
      convertedLeads,
      followUp,
      outOfReach,
      confirmed,
      leadLost,
      modRows: modRows.map((m) => ({
        ...m,
        pct: Math.round((m.rev / maxModRev) * 100),
        color: SUBMODULE_REVENUE_COLORS[m.name] ?? FEColors.primary,
      })),
    };
  }, [activeBranch, branchOptions, scopedSubmodules, effectiveSubmodule, recommendation, mult, isAssignedOnly, liveRole?.systemRole, scopedLeads]);

  if (!capabilities.screens.dashboard) {
    return (
      <View style={styles.container}>
        <ScreenHeader
          title="ServiceMetrik"
          subtitle={`${liveRole?.name ?? 'Scoped'} workspace`}
          rightAction={<StatusPill label={scopeTitle} tone="indigo" />}
        />
        <View style={{ padding: FESpacing.lg, gap: 12 }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Dashboard is not enabled for {liveRole?.name ?? 'this role'}.
            </Text>
          </CardSurface>
          {capabilities.screens.incentivePayouts ? (
            <Pressable
              onPress={() => router.replace('/(superadmin)/payouts')}
              style={styles.jumpBtn}
            >
              <Text style={styles.jumpBtnText}>Open Incentive Payouts</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="ServiceMetrik Dashboard"
        subtitle={
          isSuperAdmin
            ? 'Monitor and manage your business metrics'
            : `${liveRole?.name ?? 'Branch Admin'} · ${isAssignedOnly ? 'Assigned queue metrics' : 'Scoped metrics'}`
        }
        rightAction={<StatusPill label={scopeTitle} tone="indigo" />}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Date Range Presets */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {DATE_PRESETS.map((d) => (
            <FilterChip
              key={d.key}
              label={d.label}
              active={datePreset === d.key}
              onPress={() => setDatePreset(d.key)}
            />
          ))}
        </ScrollView>

        {/* Cascading Filters matching dashboard-filters.tsx */}
        <View style={styles.cascadeRow}>
          <Pressable
            onPress={() => !isSingleBranchOnly && setPickerOpen('branch')}
            style={[styles.cascadeBtn, isSingleBranchOnly && { backgroundColor: FEColors.muted }]}
          >
            <Text style={styles.cascadeLabel} numberOfLines={1}>
              {activeBranch
                ? activeBranch.name.replace('Nandi Toyota ', '')
                : `Assigned Branches (${branchOptions.length})`}
            </Text>
            {isSingleBranchOnly ? (
              <Ionicons name="lock-closed-outline" size={13} color={FEColors.textMuted} />
            ) : (
              <Ionicons name="chevron-down" size={14} color={FEColors.textMuted} />
            )}
          </Pressable>

          <Pressable
            onPress={() => !isFixedSubmoduleOnly && setPickerOpen('submodule')}
            style={[styles.cascadeBtn, isFixedSubmoduleOnly && { backgroundColor: FEColors.muted }]}
          >
            <Text style={styles.cascadeLabel} numberOfLines={1}>
              {effectiveSubmodule || 'All Modules'}
            </Text>
            {isFixedSubmoduleOnly ? (
              <Ionicons name="lock-closed-outline" size={13} color={FEColors.textMuted} />
            ) : (
              <Ionicons name="chevron-down" size={14} color={FEColors.textMuted} />
            )}
          </Pressable>

          <Pressable
            onPress={() => effectiveSubmodule && setPickerOpen('rec')}
            style={[styles.cascadeBtn, !effectiveSubmodule && { opacity: 0.45 }]}
          >
            <Text style={styles.cascadeLabel} numberOfLines={1}>
              {recommendation === 'all' ? 'Live / Backdated' : recommendation}
            </Text>
            <Ionicons name="chevron-down" size={14} color={FEColors.textMuted} />
          </Pressable>
        </View>

        {/* Section 1: Revenue Metrics matching revenue-metrics-section.tsx */}
        <Text style={styles.sectionTitle}>Revenue Metrics</Text>
        <Text style={styles.sectionSub}>Track revenue performance and conversion progress</Text>

        {/* Hero Emerald -> Teal Gradient Card */}
        <GradientCardSurface
          fromColor={FEColors.emeraldGradientStart}
          toColor={FEColors.emeraldGradientEnd}
          style={styles.heroShadow}
        >
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroKickerWhite}>TOTAL REVENUE</Text>
              <Text style={styles.heroAmountWhite}>{formatINR(metrics.totalRev)}</Text>
            </View>
            <View style={styles.heroIconBadgeWhite}>
              <Ionicons name="cash-outline" size={20} color="#FFFFFF" />
            </View>
          </View>
          <View style={styles.heroProgressRow}>
            <View style={{ flex: 1 }}>
              <ProgressBar
                percent={metrics.revProgress}
                height={6}
                color="#FFFFFF"
                trackColor="rgba(255,255,255,0.28)"
              />
            </View>
            <View style={styles.heroBadgeWhite}>
              <Text style={styles.heroBadgeTextWhite}>{metrics.revProgress}% target</Text>
            </View>
          </View>
        </GradientCardSurface>

        {/* SA Revenue & Backend Revenue matching emerald-50 cards */}
        <View style={styles.splitGridRow}>
          <View style={styles.emeraldSubCard}>
            <Text style={styles.emeraldSubLabel}>SA Revenue</Text>
            <Text style={styles.tileValue}>{formatINR(metrics.saRev)}</Text>
          </View>
          <View style={styles.emeraldSubCard}>
            <Text style={styles.emeraldSubLabel}>Backend Revenue</Text>
            <Text style={styles.tileValue}>{formatINR(metrics.backendRev)}</Text>
          </View>
        </View>

        {/* Revenue Progress matching revenue-progress-card.tsx (#6366f1 + #22c55e) */}
        <CardSurface style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeading}>Revenue Progress</Text>
            <StatusPill label={`${metrics.revProgress}% achieved`} tone="emerald" />
          </View>
          <View style={{ gap: 10, marginTop: 8 }}>
            <View>
              <View style={styles.rowBetween}>
                <Text style={styles.modName}>Qualified Potential</Text>
                <Text style={[styles.modVal, { color: '#6366F1' }]}>{formatINR(metrics.qualifiedRev)}</Text>
              </View>
              <View style={{ marginTop: 5 }}>
                <ProgressBar percent={100} height={6} color="#6366F1" trackColor="#EEF2FF" />
              </View>
            </View>
            <View>
              <View style={styles.rowBetween}>
                <Text style={styles.modName}>Generated Revenue</Text>
                <Text style={[styles.modVal, { color: '#16A34A' }]}>{formatINR(metrics.totalRev)}</Text>
              </View>
              <View style={{ marginTop: 5 }}>
                <ProgressBar percent={metrics.revProgress} height={6} color="#22C55E" trackColor="#ECFDF5" />
              </View>
            </View>
          </View>
        </CardSurface>

        {/* Revenue by Module matching revenue-colors.ts */}
        <CardSurface style={styles.sectionCard}>
          <Text style={styles.cardHeading}>Revenue by Module</Text>
          <View style={{ gap: 10, marginTop: 10 }}>
            {metrics.modRows.map((m) => (
              <View key={m.name}>
                <View style={styles.rowBetween}>
                  <View style={styles.modLabelRow}>
                    <View style={[styles.colorDot, { backgroundColor: m.color }]} />
                    <Text style={styles.modName}>{m.name}</Text>
                  </View>
                  <Text style={styles.modVal}>{formatINR(m.rev)}</Text>
                </View>
                <View style={{ marginTop: 5 }}>
                  <ProgressBar percent={m.pct} height={6} color={m.color} trackColor={FEColors.muted} />
                </View>
              </View>
            ))}
          </View>
        </CardSurface>

        {/* Section 2: Captured Lead Overview matching captured-lead-overview-section.tsx */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Captured Lead Overview</Text>
        <Text style={styles.sectionSub}>Monitor lead acquisition and qualification status</Text>

        {/* Total Leads Indigo -> Purple Gradient Hero */}
        <GradientCardSurface
          fromColor={FEColors.indigoGradientStart}
          toColor={FEColors.indigoGradientEnd}
          style={styles.heroShadow}
        >
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.heroKickerWhite}>TOTAL LEADS</Text>
              <Text style={styles.heroAmountWhite}>{metrics.totalLeads}</Text>
              <Text style={styles.heroMetaWhite}>100% captured across channels</Text>
            </View>
            <View style={styles.heroIconBadgeWhite}>
              <Ionicons name="locate-outline" size={20} color="#FFFFFF" />
            </View>
          </View>
        </GradientCardSurface>

        {/* Cold / Qualified / Converted colored KPI cards */}
        <View style={styles.grid2}>
          <CardSurface style={styles.halfCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.statKicker}>COLD LEADS</Text>
              <View style={[styles.miniIconChip, { backgroundColor: '#DBEAFE' }]}>
                <Ionicons name="lock-closed-outline" size={14} color="#2563EB" />
              </View>
            </View>
            <Text style={[styles.kpiNum, { color: '#1E3A8A' }]}>{metrics.coldLeads}</Text>
            <ProgressBar
              percent={(metrics.coldLeads / Math.max(1, metrics.totalLeads)) * 100}
              height={5}
              color="#3B82F6"
              trackColor="#EFF6FF"
            />
            <Text style={styles.kpiMeta}>
              {Math.round((metrics.coldLeads / Math.max(1, metrics.totalLeads)) * 100)}% of total
            </Text>
          </CardSurface>

          <CardSurface style={styles.halfCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.statKicker}>QUALIFIED</Text>
              <View style={[styles.miniIconChip, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="flash-outline" size={14} color="#D97706" />
              </View>
            </View>
            <Text style={[styles.kpiNum, { color: '#92400E' }]}>{metrics.qualifiedLeads}</Text>
            <ProgressBar
              percent={(metrics.qualifiedLeads / Math.max(1, metrics.totalLeads)) * 100}
              height={5}
              color="#F59E0B"
              trackColor="#FFFBEB"
            />
            <Text style={styles.kpiMeta}>
              {Math.round((metrics.qualifiedLeads / Math.max(1, metrics.totalLeads)) * 100)}% of total
            </Text>
          </CardSurface>

          <CardSurface style={[styles.halfCard, { width: '100%' }]}>
            <View style={styles.rowBetween}>
              <View style={{ gap: 2 }}>
                <Text style={styles.statKicker}>CONVERTED LEADS</Text>
                <Text style={[styles.kpiNum, { color: '#065F46' }]}>{metrics.convertedLeads}</Text>
              </View>
              <View style={[styles.miniIconChip, { backgroundColor: '#D1FAE5', width: 34, height: 34 }]}>
                <Ionicons name="checkmark-circle-outline" size={18} color="#059669" />
              </View>
            </View>
            <ProgressBar
              percent={(metrics.convertedLeads / Math.max(1, metrics.qualifiedLeads)) * 100}
              height={6}
              color="#10B981"
              trackColor="#ECFDF5"
            />
            <Text style={styles.kpiMeta}>
              {Math.round((metrics.convertedLeads / Math.max(1, metrics.qualifiedLeads)) * 100)}% conversion of qualified leads
            </Text>
          </CardSurface>
        </View>

        {/* Section 3: Qualified Leads Status matching qualified-leads-status-section.tsx */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Qualified Leads Status</Text>
        <Text style={styles.sectionSub}>Breakdown of qualified lead stages and outcomes</Text>
        <View style={styles.grid2}>
          {[
            {
              label: 'Follow Up',
              val: metrics.followUp,
              bg: '#FFFBEB',
              border: '#FCD34D',
              iconBg: '#FEF3C7',
              iconColor: '#D97706',
              barColor: '#F59E0B',
              icon: 'time-outline' as const,
            },
            {
              label: 'Out of Reach',
              val: metrics.outOfReach,
              bg: '#EEF2FF',
              border: '#A5B4FC',
              iconBg: '#E0E7FF',
              iconColor: '#4F46E5',
              barColor: '#6366F1',
              icon: 'call-outline' as const,
            },
            {
              label: 'Confirmed',
              val: metrics.confirmed,
              bg: '#ECFDF5',
              border: '#6EE7B7',
              iconBg: '#D1FAE5',
              iconColor: '#059669',
              barColor: '#34D399',
              icon: 'checkmark-done-outline' as const,
            },
            {
              label: 'Lead Lost',
              val: metrics.leadLost,
              bg: '#FFF1F2',
              border: '#FDA4AF',
              iconBg: '#FFE4E6',
              iconColor: '#E11D48',
              barColor: '#F43F5E',
              icon: 'close-circle-outline' as const,
            },
          ].map((s) => (
            <CardSurface
              key={s.label}
              style={[styles.halfCard, { backgroundColor: s.bg, borderColor: s.border }]}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.statKicker, { color: s.iconColor }]}>{s.label.toUpperCase()}</Text>
                <View style={[styles.miniIconChip, { backgroundColor: s.iconBg }]}>
                  <Ionicons name={s.icon} size={13} color={s.iconColor} />
                </View>
              </View>
              <Text style={styles.kpiNum}>{s.val}</Text>
              <ProgressBar
                percent={(s.val / Math.max(1, metrics.qualifiedLeads)) * 100}
                height={5}
                color={s.barColor}
                trackColor="rgba(255,255,255,0.8)"
              />
            </CardSurface>
          ))}
        </View>

        {/* Team Lead: Reporting Service Advisors (Descendants Scope) */}
        {liveRole?.systemRole === 'Team Lead' ? (
          <View style={{ gap: 8, marginTop: 8 }}>
            <Text style={styles.sectionTitle}>
              My Reporting Team ({reportingDescendants.length} SA{reportingDescendants.length === 1 ? '' : 's'})
            </Text>
            <Text style={styles.sectionSub}>
              Service Advisors assigned to you during Onboarding
            </Text>
            {reportingDescendants.length === 0 ? (
              <CardSurface>
                <Text style={styles.sectionSub}>
                  No Service Advisors are assigned to you yet. Ask an Admin to assign SAs to your team.
                </Text>
              </CardSurface>
            ) : (
              reportingDescendants.map((sa) => {
                const saLeads = scopedLeads.filter((l) => l.createdBy === sa.name);
                const saConverted = saLeads.filter(
                  (l) => l.status === 'Confirmed' || l.status === 'Converted',
                ).length;
                const saBranch =
                  scopedBranches.find((b) => sa.branchIds.includes(b.id))?.name.replace('Nandi Toyota ', '') ??
                  'Branch';
                return (
                  <CardSurface key={sa.userId} style={{ gap: 8 }}>
                    <View style={styles.rowBetween}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.teamName}>
                          {sa.name} <Text style={styles.sectionSub}>({sa.empId})</Text>
                        </Text>
                        <Text style={styles.sectionSub}>{saBranch}</Text>
                      </View>
                      <StatusPill label={`${saLeads.length} leads`} tone="indigo" />
                    </View>
                    <View style={styles.rowBetween}>
                      <Text style={styles.kpiMeta}>{sa.email}</Text>
                      <Text style={[styles.kpiMeta, { color: FEColors.successText, fontWeight: '700' }]}>
                        {saConverted} Confirmed / Converted
                      </Text>
                    </View>
                  </CardSurface>
                );
              })
            )}
          </View>
        ) : null}
      </ScrollView>

      {/* Pickers */}
      <BottomSheetModal
        visible={pickerOpen === 'branch'}
        title="Select Branch Scope"
        subtitle="Changing branch resets submodule filter"
        onClose={() => setPickerOpen(null)}
      >
        <Pressable
          onPress={() => handleSelectBranch(0)}
          style={[styles.pickerRow, branchId === 0 && styles.pickerRowActive]}
        >
          <Text style={styles.pickerText}>All Scoped Branches ({branchOptions.length})</Text>
          {branchId === 0 ? <Ionicons name="checkmark" size={18} color={FEColors.primary} /> : null}
        </Pressable>
        {branchOptions.map((b) => (
          <Pressable
            key={b.id}
            onPress={() => handleSelectBranch(b.id)}
            style={[styles.pickerRow, branchId === b.id && styles.pickerRowActive]}
          >
            <Text style={styles.pickerText}>{b.name}</Text>
            {branchId === b.id ? <Ionicons name="checkmark" size={18} color={FEColors.primary} /> : null}
          </Pressable>
        ))}
      </BottomSheetModal>

      <BottomSheetModal
        visible={pickerOpen === 'submodule'}
        title="Select Submodule"
        subtitle="Unlocks Recommendation filter when picked"
        onClose={() => setPickerOpen(null)}
      >
        <Pressable
          onPress={() => handleSelectSubmodule('')}
          style={[styles.pickerRow, submodule === '' && styles.pickerRowActive]}
        >
          <Text style={styles.pickerText}>All Scoped Modules ({scopedSubmodules.length})</Text>
          {submodule === '' ? <Ionicons name="checkmark" size={18} color={FEColors.primary} /> : null}
        </Pressable>
        {scopedSubmodules.map((sm) => (
          <Pressable
            key={sm.id}
            onPress={() => handleSelectSubmodule(sm.name)}
            style={[styles.pickerRow, submodule === sm.name && styles.pickerRowActive]}
          >
            <View style={styles.modLabelRow}>
              <View style={[styles.colorDot, { backgroundColor: SUBMODULE_REVENUE_COLORS[sm.name] ?? FEColors.primary }]} />
              <Text style={styles.pickerText}>{sm.name}</Text>
            </View>
            {submodule === sm.name ? <Ionicons name="checkmark" size={18} color={FEColors.primary} /> : null}
          </Pressable>
        ))}
      </BottomSheetModal>

      <BottomSheetModal
        visible={pickerOpen === 'rec'}
        title="Recommendation Type"
        onClose={() => setPickerOpen(null)}
      >
        {(['all', 'Live', 'Backdated'] as const).map((r) => (
          <Pressable
            key={r}
            onPress={() => {
              setRecommendation(r);
              setPickerOpen(null);
            }}
            style={[styles.pickerRow, recommendation === r && styles.pickerRowActive]}
          >
            <Text style={styles.pickerText}>
              {r === 'all' ? 'All Recommendations' : r}
            </Text>
            {recommendation === r ? <Ionicons name="checkmark" size={18} color={FEColors.primary} /> : null}
          </Pressable>
        ))}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FEColors.background },
  scroll: { padding: FESpacing.lg, paddingBottom: 32, gap: 12 },
  chipRow: { flexGrow: 0 },
  cascadeRow: { flexDirection: 'row', gap: 6 },
  cascadeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cascadeLabel: { fontSize: 11, fontWeight: '600', color: FEColors.textPrimary, flex: 1 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: FEColors.textPrimary },
  sectionSub: { fontSize: 12, color: FEColors.textMuted, marginTop: -8 },
  heroShadow: {
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  heroKickerWhite: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.88)',
    letterSpacing: 0.5,
  },
  heroAmountWhite: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginTop: 2 },
  heroMetaWhite: { fontSize: 12, color: 'rgba(255,255,255,0.88)', marginTop: 3 },
  heroIconBadgeWhite: {
    width: 38,
    height: 38,
    borderRadius: FERadius.lg,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  heroBadgeWhite: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: FERadius.full,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  heroBadgeTextWhite: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  splitGridRow: { flexDirection: 'row', gap: 8 },
  emeraldSubCard: {
    flex: 1,
    backgroundColor: FEColors.successBg,
    borderWidth: 1,
    borderColor: FEColors.successBorder,
    borderRadius: FERadius.lg,
    padding: 12,
  },
  emeraldSubLabel: { fontSize: 11, fontWeight: '700', color: FEColors.successText },
  sectionCard: { gap: 4 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  statKicker: { fontSize: 10, fontWeight: '700', color: FEColors.textMuted, letterSpacing: 0.4 },
  tileValue: { fontSize: 16, fontWeight: '800', color: FEColors.textPrimary, marginTop: 3 },
  cardHeading: { fontSize: 13, fontWeight: '700', color: FEColors.textPrimary },
  modLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  modName: { fontSize: 12, fontWeight: '600', color: FEColors.textSecondary },
  modVal: { fontSize: 12, fontWeight: '700', color: FEColors.textPrimary },
  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  halfCard: { width: '48.7%', gap: 6 },
  miniIconChip: {
    width: 26,
    height: 26,
    borderRadius: FERadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiNum: { fontSize: 21, fontWeight: '800', color: FEColors.textPrimary },
  kpiMeta: { fontSize: 11, color: FEColors.textMuted },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: FERadius.md,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  pickerRowActive: { backgroundColor: FEColors.primarySoftBg },
  pickerText: { fontSize: 13, fontWeight: '600', color: FEColors.textPrimary },
  jumpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: FEColors.primary,
    borderRadius: FERadius.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  jumpBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  teamName: { fontSize: 13, fontWeight: '700', color: FEColors.textPrimary },
});
