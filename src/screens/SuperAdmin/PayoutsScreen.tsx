import {
  ActionButton,
  BottomSheetModal,
  CardSurface,
  FilterChip,
  ScreenHeader,
  SegmentedTabs,
  StatusPill,
  type PillTone,
} from '@/components/ui/MobilePrimitives';
import {
  ALL_SUBMODULES,
  confirmPayoutSettlement,
  decidePayoutRequests,
  dismissPreparedRun,
  downloadPayoutSheet,
  submitPayoutRequests,
  uploadPayoutUtrExcel,
  type PayoutPersonRecord,
  type PayoutStatusKey,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type PayoutTab = 'prepare' | 'review' | 'confirm' | 'overview';

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

const STATUS_META: Record<
  PayoutStatusKey,
  { label: string; tone: PillTone; bg: string; border: string; ink: string }
> = {
  to_be_paid: { label: 'To be Paid', tone: 'neutral', bg: '#F8FAFC', border: '#CBD5E1', ink: '#334155' },
  requested: { label: 'Requested', tone: 'amber', bg: '#FFFBEB', border: '#FDE68A', ink: '#B45309' },
  approved: { label: 'Approved', tone: 'blue', bg: '#EFF6FF', border: '#BFDBFE', ink: '#1D4ED8' },
  on_hold: { label: 'On Hold', tone: 'orange', bg: '#FFF7ED', border: '#FED7AA', ink: '#C2410C' },
  payment_waiting: { label: 'Sent for payment', tone: 'indigo', bg: '#EEF2FF', border: '#C7D2FE', ink: '#4338CA' },
  paid: { label: 'Paid', tone: 'emerald', bg: '#ECFDF5', border: '#A7F3D0', ink: '#047857' },
  rejected: { label: 'Rejected', tone: 'red', bg: '#FEF2F2', border: '#FECACA', ink: '#B91C1C' },
};

const isSelectableForSubmit = (status: PayoutStatusKey) =>
  status === 'to_be_paid' || status === 'rejected';

const isSelectableForSuperAdminDecision = (status: PayoutStatusKey) =>
  status === 'requested' || status === 'on_hold';

const getStatusMeta = (status: PayoutStatusKey, isSuperAdmin: boolean) => {
  const base = STATUS_META[status];
  if (!isSuperAdmin) return base;
  if (status === 'to_be_paid') return { ...base, label: 'Yet to Pay' };
  if (status === 'requested') return { ...base, label: 'Waiting for approval' };
  return base;
};

export function PayoutsScreen() {
  const { store, capabilities, payoutPeople: scopedPayoutPeople, isSuperAdmin, liveRole } = useAdminScope();
  const canDismissPreparedRun = isSuperAdmin || liveRole?.systemRole === 'Finance';
  const [activeTab, setActiveTab] = useState<PayoutTab>('prepare');
  const [guideOpen, setGuideOpen] = useState(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Selections per tab
  const [selectedPrepareIds, setSelectedPrepareIds] = useState<number[]>([]);
  const [selectedReviewIds, setSelectedReviewIds] = useState<number[]>([]);
  const [selectedConfirmIds, setSelectedConfirmIds] = useState<number[]>([]);

  // Review decision modal / note
  const [decisionNote, setDecisionNote] = useState('');
  const [rejectModalIds, setRejectModalIds] = useState<number[] | null>(null);

  // Confirm settlement modal
  const [utrModalOpen, setUtrModalOpen] = useState(false);
  const [utrInput, setUtrInput] = useState('UTR2612038841');
  const [confirmStageFilter, setConfirmStageFilter] = useState<'all' | 'approved' | 'payment_waiting'>('all');

  // SA/BSA list UI state: status KPI filter, collapsible module rows, Upload Excel UTR modal
  const [listStatusFilter, setListStatusFilter] = useState<'all' | PayoutStatusKey>('all');
  const [expandedUserIds, setExpandedUserIds] = useState<number[]>([]);
  const [uploadExcelOpen, setUploadExcelOpen] = useState(false);
  const [excelUtrDrafts, setExcelUtrDrafts] = useState<Record<number, string>>({});

  // Overview toggle
  const [overviewMode, setOverviewMode] = useState<'people' | 'requests'>('people');

  const prepareList = useMemo(
    () => scopedPayoutPeople.filter((p) => isSelectableForSubmit(p.status)),
    [scopedPayoutPeople],
  );
  const filteredSaBsaList = useMemo(
    () =>
      listStatusFilter === 'all'
        ? scopedPayoutPeople
        : scopedPayoutPeople.filter((p) => p.status === listStatusFilter),
    [scopedPayoutPeople, listStatusFilter],
  );
  const approvedList = useMemo(
    () => scopedPayoutPeople.filter((p) => p.status === 'approved'),
    [scopedPayoutPeople],
  );
  const settleableList = useMemo(
    () => scopedPayoutPeople.filter((p) => p.status === 'approved' || p.status === 'payment_waiting'),
    [scopedPayoutPeople],
  );
  const reviewList = useMemo(
    () => scopedPayoutPeople.filter((p) => isSelectableForSuperAdminDecision(p.status)),
    [scopedPayoutPeople],
  );
  const superAdminSelectedRequestedCount = useMemo(
    () =>
      scopedPayoutPeople.filter(
        (p) => selectedReviewIds.includes(p.userId) && p.status === 'requested',
      ).length,
    [scopedPayoutPeople, selectedReviewIds],
  );
  const confirmList = useMemo(
    () =>
      scopedPayoutPeople.filter((p) => {
        if (confirmStageFilter === 'approved') return p.status === 'approved';
        if (confirmStageFilter === 'payment_waiting') return p.status === 'payment_waiting';
        return p.status === 'approved' || p.status === 'payment_waiting';
      }),
    [scopedPayoutPeople, confirmStageFilter],
  );

  const overviewBuckets = useMemo(() => {
    const keys: PayoutStatusKey[] = [
      'to_be_paid',
      'requested',
      'approved',
      'on_hold',
      'rejected',
      'paid',
    ];
    return keys.map((key) => {
      const items = scopedPayoutPeople.filter((p) => p.status === key);
      const total = items.reduce((sum, p) => sum + p.amount, 0);
      return { key, meta: getStatusMeta(key, isSuperAdmin), count: items.length, total, items };
    });
  }, [scopedPayoutPeople, isSuperAdmin]);

  const toggleId = (list: number[], setList: React.Dispatch<React.SetStateAction<number[]>>, id: number) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const selectedPrepareTotal = useMemo(
    () => prepareList.filter((p) => selectedPrepareIds.includes(p.userId)).reduce((s, p) => s + p.amount, 0),
    [prepareList, selectedPrepareIds],
  );

  const handleSubmitPrepare = () => {
    if (selectedPrepareIds.length === 0) return;
    const count = selectedPrepareIds.length;
    submitPayoutRequests(selectedPrepareIds);
    setSelectedPrepareIds([]);
    setFeedbackBanner(`Submitted ${count} user(s) for SuperAdmin approval -> Status changed to Requested.`);
  };

  const handleApproveReview = (ids: number[]) => {
    if (ids.length === 0) return;
    decidePayoutRequests(ids, 'approved', decisionNote);
    setSelectedReviewIds((prev) => prev.filter((x) => !ids.includes(x)));
    setDecisionNote('');
    setFeedbackBanner(`Approved ${ids.length} payout request(s) -> Download Excel is now enabled.`);
  };

  const handleHoldReview = (ids: number[]) => {
    const holdTargets = scopedPayoutPeople
      .filter((p) => ids.includes(p.userId) && p.status === 'requested')
      .map((p) => p.userId);
    if (holdTargets.length === 0) return;
    decidePayoutRequests(holdTargets, 'on_hold', decisionNote || 'Placed On Hold for verification');
    setSelectedReviewIds((prev) => prev.filter((x) => !holdTargets.includes(x)));
    setDecisionNote('');
    setFeedbackBanner(`Placed ${holdTargets.length} waiting request(s) On Hold (can Approve or Reject later).`);
  };

  const handleConfirmReject = () => {
    if (!rejectModalIds || rejectModalIds.length === 0) return;
    decidePayoutRequests(rejectModalIds, 'rejected', decisionNote || 'Returned for verification');
    setSelectedReviewIds((prev) => prev.filter((x) => !rejectModalIds.includes(x)));
    setRejectModalIds(null);
    setDecisionNote('');
    setFeedbackBanner('Rejected payout request(s) -> Status changed to Rejected.');
  };

  const handleDownloadSheet = () => {
    const targets = approvedList.map((p) => p.userId);
    if (targets.length === 0) {
      setFeedbackBanner('Approve requests first — Download Excel unlocks once status is Approved.');
      return;
    }
    const csvHeader = 'User ID,Emp ID,Name,Role,Branch,Qualified Leads,Total Incentive,Status';
    const csvRows = approvedList.map(
      (p) =>
        `${p.userId},${p.empId},"${p.name}",${p.roleType},"${p.branchName}",${p.qualifiedCount},${p.amount},Approved`,
    );
    const csvContent = [csvHeader, ...csvRows].join('\n');
    if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'servicemetrik-approved-incentives.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
    downloadPayoutSheet(targets);
    setSelectedConfirmIds([]);
    setFeedbackBanner(`Downloaded Excel sheet for ${approvedList.length} Approved user(s) -> ready to send to external payment team.`);
  };

  const handleOpenUploadExcel = () => {
    const drafts: Record<number, string> = {};
    settleableList.forEach((p, idx) => {
      drafts[p.userId] = excelUtrDrafts[p.userId] || `UTR261207${String(101 + idx).padStart(3, '0')}`;
    });
    setExcelUtrDrafts(drafts);
    setUploadExcelOpen(true);
  };

  const handleConfirmUploadExcel = () => {
    if (settleableList.length === 0) return;
    const rows = settleableList.map((p, idx) => ({
      userId: p.userId,
      utrNumber: excelUtrDrafts[p.userId] || `UTR261207${String(101 + idx).padStart(3, '0')}`,
    }));
    uploadPayoutUtrExcel(rows);
    setUploadExcelOpen(false);
    setFeedbackBanner(`Uploaded UTR Excel sheet for ${rows.length} user(s) -> Status changed to Paid.`);
  };

  const handleConfirmUtr = () => {
    const targets =
      selectedConfirmIds.length > 0
        ? selectedConfirmIds
        : confirmList.map((p) => p.userId);
    if (targets.length === 0) return;
    confirmPayoutSettlement(targets, utrInput);
    setSelectedConfirmIds([]);
    setUtrModalOpen(false);
    setFeedbackBanner(`Settled ${targets.length} payment(s) with reference ${utrInput || 'UTR'}.`);
  };

  const renderPersonCard = (
    p: PayoutPersonRecord,
    selectable: boolean,
    selected: boolean,
    onToggle?: () => void,
    footerSlot?: React.ReactNode,
  ) => {
    const meta = getStatusMeta(p.status, isSuperAdmin);
    const isExpanded = expandedUserIds.includes(p.userId);
    return (
      <CardSurface key={p.userId} style={selected ? styles.cardSelected : undefined}>
        <Pressable
          onPress={selectable ? onToggle : undefined}
          style={styles.personTop}
          disabled={!selectable}
        >
          {selectable ? (
            <View style={[styles.checkbox, selected && styles.checkboxActive]}>
              {selected ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
            </View>
          ) : null}
          <View style={{ flex: 1, gap: 2 }}>
            <View style={styles.personTitleRow}>
              <Text style={styles.personName}>{p.name}</Text>
              <Text style={styles.personEmp}>{p.empId}</Text>
              <StatusPill label={p.roleType} tone="neutral" />
            </View>
            <Text style={styles.personSub}>
              {p.branchName} · {p.qualifiedCount} qualified lead{p.qualifiedCount === 1 ? '' : 's'}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 4 }}>
            <Text style={styles.personAmount}>{formatINR(p.amount)}</Text>
            <StatusPill label={meta.label} tone={meta.tone} />
          </View>
        </Pressable>

        {/* Collapsible Per-Module Incentive Breakdown Dropdown */}
        <Pressable
          onPress={() => toggleId(expandedUserIds, setExpandedUserIds, p.userId)}
          style={styles.collapseToggle}
        >
          <Text style={styles.collapseToggleText}>
            Module-wise Breakdown ({p.breakdown.length} active · {ALL_SUBMODULES.length} modules)
          </Text>
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={15}
            color={FEColors.primary}
          />
        </Pressable>

        {isExpanded ? (
          <View style={styles.moduleDropdownBox}>
            {ALL_SUBMODULES.map((sm) => {
              const b = p.breakdown.find((item) => item.submodule === sm.name);
              const qCount = b?.count ?? 0;
              const modAmt = b?.amount ?? 0;
              return (
                <View key={sm.id} style={styles.moduleDropRow}>
                  <Text style={styles.moduleDropName}>{sm.name}</Text>
                  <Text style={styles.moduleDropLeads}>{qCount} qualified</Text>
                  <Text style={[styles.moduleDropAmt, modAmt > 0 && { color: FEColors.primary }]}>
                    {formatINR(modAmt)}
                  </Text>
                </View>
              );
            })}
            <View style={[styles.moduleDropRow, styles.moduleDropTotalRow]}>
              <Text style={styles.moduleDropTotalLabel}>Total Incentive</Text>
              <Text style={styles.moduleDropLeads}>{p.qualifiedCount} qualified</Text>
              <Text style={styles.moduleDropTotalVal}>{formatINR(p.amount)}</Text>
            </View>
          </View>
        ) : null}

        {p.utrNumber || p.note ? (
          <View style={styles.noteLine}>
            <Text style={styles.noteText} numberOfLines={2}>
              {p.utrNumber ? `UTR: ${p.utrNumber} · ` : ''}
              {p.note}
            </Text>
            <Text style={styles.updatedAtText}>{p.updatedAt}</Text>
          </View>
        ) : null}

        {footerSlot}
      </CardSurface>
    );
  };

  const queueItems: { key: PayoutTab; label: string }[] = [
    ...(capabilities.payoutsSubmit
      ? [{ key: 'prepare' as const, label: `SA/BSA Users (${scopedPayoutPeople.length})` }]
      : []),
    ...(capabilities.payoutsSubmit || capabilities.payoutsDecide
      ? [{ key: 'review' as const, label: `Review (${reviewList.length})` }]
      : []),
    ...(!isSuperAdmin && (capabilities.payoutsExport || capabilities.payoutsSettle)
      ? [{ key: 'confirm' as const, label: `Confirm (${confirmList.length})` }]
      : []),
    { key: 'overview' as const, label: `Overview (${scopedPayoutPeople.length})` },
  ];
  const resolvedTab = queueItems.some((q) => q.key === activeTab) ? activeTab : queueItems[0].key;

  if (!capabilities.screens.incentivePayouts) {
    return (
      <View style={styles.root}>
        <ScreenHeader title="Payouts Restricted" subtitle="Access not enabled for this role" />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Incentive Payouts is not available for this role.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={isSuperAdmin || liveRole?.systemRole === 'Finance' ? 'SA/BSA Users List' : 'Incentive Payouts'}
        subtitle={
          isSuperAdmin
            ? 'Approve, put On Hold, or Reject submitted requests'
            : 'Submit To be Paid requests, export Excel & upload UTR'
        }
        rightAction={
          <Pressable onPress={() => setGuideOpen((v) => !v)} style={styles.guideBtn}>
            <Ionicons name="help-circle-outline" size={16} color={FEColors.primary} />
            <Text style={styles.guideBtnText}>How it works</Text>
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {guideOpen ? (
          <CardSurface style={{ backgroundColor: FEColors.primarySoftBg, borderColor: FEColors.primarySoftBorder }}>
            <View style={styles.guideHeader}>
              <Text style={[styles.sectionLabel, { color: FEColors.primary }]}>PAYOUT WORKFLOW STEPS</Text>
              <Pressable onPress={() => setGuideOpen(false)}>
                <Text style={[styles.dismissText, { color: FEColors.primary }]}>Hide</Text>
              </Pressable>
            </View>
            <View style={{ gap: 6, marginTop: 6 }}>
              <Text style={styles.guideStep}>1. Earned: Automatic when a lead qualifies (voided if Cold/Lead Lost before approval).</Text>
              <Text style={styles.guideStep}>2. Request: Select period & people in Prepare payouts, then submit for approval.</Text>
              <Text style={styles.guideStep}>3. Review: Approver verifies and clicks Approve (note required) or Reject.</Text>
              <Text style={styles.guideStep}>4. Send (Optional): Export payout sheet and mark approved requests as Sent for payment.</Text>
              <Text style={styles.guideStep}>5. Pay: Confirm bank transfer UTR reference to move status to Paid.</Text>
            </View>
          </CardSurface>
        ) : null}

        {feedbackBanner ? (
          <View style={styles.banner}>
            <Ionicons name="checkmark-circle-outline" size={16} color={FEColors.successText} />
            <Text style={styles.bannerText}>{feedbackBanner}</Text>
            <Pressable onPress={() => setFeedbackBanner(null)} hitSlop={8}>
              <Ionicons name="close" size={16} color={FEColors.textMuted} />
            </Pressable>
          </View>
        ) : null}

        <SegmentedTabs<PayoutTab>
          value={resolvedTab}
          onChange={setActiveTab}
          items={queueItems}
        />

        {resolvedTab === 'prepare' ? (
          <>
            {/* Status KPI Cards of All Statuses */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              <Pressable
                onPress={() => setListStatusFilter('all')}
                style={[styles.kpiChipCard, listStatusFilter === 'all' && styles.kpiChipCardActive]}
              >
                <Text style={styles.kpiChipLabel}>All Users</Text>
                <Text style={styles.kpiChipCount}>{scopedPayoutPeople.length}</Text>
                <Text style={styles.kpiChipVal}>
                  {formatINR(scopedPayoutPeople.reduce((s, p) => s + p.amount, 0))}
                </Text>
              </Pressable>
              {overviewBuckets.map((b) => (
                <Pressable
                  key={b.key}
                  onPress={() => setListStatusFilter(listStatusFilter === b.key ? 'all' : b.key)}
                  style={[styles.kpiChipCard, listStatusFilter === b.key && styles.kpiChipCardActive]}
                >
                  <StatusPill label={b.meta.label} tone={b.meta.tone} />
                  <Text style={styles.kpiChipCount}>{b.count}</Text>
                  <Text style={styles.kpiChipVal}>{formatINR(b.total)}</Text>
                </Pressable>
              ))}
            </ScrollView>

            {/* Top Action Items Bar */}
            {isSuperAdmin ? (
              <CardSurface style={{ gap: 10 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sectionLabel}>SUPERADMIN DECISION ACTIONS</Text>
                    <Text style={styles.personSub}>
                      {selectedReviewIds.length} selected ({reviewList.length} Waiting for approval / On Hold)
                    </Text>
                  </View>
                  {reviewList.length > 0 ? (
                    <Pressable
                      onPress={() =>
                        setSelectedReviewIds(
                          selectedReviewIds.length === reviewList.length
                            ? []
                            : reviewList.map((p) => p.userId),
                        )
                      }
                    >
                      <Text style={styles.linkAction}>
                        {selectedReviewIds.length === reviewList.length ? 'Clear all' : 'Select Actionable'}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <Text style={styles.personSub}>
                  &quot;Yet to Pay&quot; users cannot be selected or submitted by SuperAdmin — wait for Accounts Executive to submit.
                </Text>

                <View style={styles.topActionRow}>
                  <ActionButton
                    label={`Approve (${selectedReviewIds.length})`}
                    onPress={() => handleApproveReview(selectedReviewIds)}
                    disabled={selectedReviewIds.length === 0}
                    style={{ flex: 1, paddingVertical: 8 }}
                  />
                  <ActionButton
                    label={`On hold (${superAdminSelectedRequestedCount})`}
                    variant="outline"
                    onPress={() => handleHoldReview(selectedReviewIds)}
                    disabled={superAdminSelectedRequestedCount === 0}
                    style={{ flex: 1, paddingVertical: 8 }}
                  />
                  <ActionButton
                    label={`Reject (${selectedReviewIds.length})`}
                    variant="danger"
                    onPress={() => setRejectModalIds(selectedReviewIds)}
                    disabled={selectedReviewIds.length === 0}
                    style={{ flex: 1, paddingVertical: 8 }}
                  />
                </View>
              </CardSurface>
            ) : (
              <CardSurface style={{ gap: 10 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.sectionLabel}>TOP ACTION ITEMS</Text>
                    <Text style={styles.personSub}>
                      {selectedPrepareIds.length} selected ({formatINR(selectedPrepareTotal)}) · {approvedList.length} approved
                    </Text>
                  </View>
                  {prepareList.length > 0 ? (
                    <Pressable
                      onPress={() =>
                        setSelectedPrepareIds(
                          selectedPrepareIds.length === prepareList.length
                            ? []
                            : prepareList.map((p) => p.userId),
                        )
                      }
                    >
                      <Text style={styles.linkAction}>
                        {selectedPrepareIds.length === prepareList.length ? 'Clear all' : 'Select Eligible'}
                      </Text>
                    </Pressable>
                  ) : null}
                </View>

                <View style={styles.topActionRow}>
                  <ActionButton
                    label={`Submit (${selectedPrepareIds.length})`}
                    icon="send-outline"
                    onPress={handleSubmitPrepare}
                    disabled={selectedPrepareIds.length === 0}
                    style={{ flex: 1, paddingVertical: 8 }}
                  />
                  {capabilities.payoutsExport ? (
                    <ActionButton
                      label={`Download Excel (${approvedList.length})`}
                      variant="outline"
                      icon="download-outline"
                      onPress={handleDownloadSheet}
                      disabled={approvedList.length === 0}
                      style={{ flex: 1, paddingVertical: 8 }}
                    />
                  ) : null}
                  {capabilities.payoutsSettle ? (
                    <ActionButton
                      label="Upload Excel"
                      variant="outline"
                      icon="cloud-upload-outline"
                      onPress={handleOpenUploadExcel}
                      disabled={settleableList.length === 0}
                      style={{ flex: 1, paddingVertical: 8 }}
                    />
                  ) : null}
                </View>
              </CardSurface>
            )}

            {store.preparedRuns.length > 0 && !isSuperAdmin && prepareList.length > 0 ? (
              <View style={{ gap: 8 }}>
                <Text style={styles.sectionLabel}>PREPARED ACCRUAL PERIODS</Text>
                {store.preparedRuns.map((run) => {
                  const displayUsers = prepareList.length;
                  const displayLeads = prepareList.reduce((sum, p) => sum + p.qualifiedCount, 0);
                  const displayAmount = prepareList.reduce((sum, p) => sum + p.amount, 0);
                  return (
                    <CardSurface key={run.id} style={{ gap: 8 }}>
                      <View style={styles.runTopRow}>
                        <View>
                          <Text style={styles.runDates}>
                            {run.periodFrom} - {run.periodTo}
                          </Text>
                          <Text style={styles.personSub}>
                            {displayUsers} users · {displayLeads} qualified leads
                          </Text>
                        </View>
                        <Text style={styles.personAmount}>{formatINR(displayAmount)}</Text>
                      </View>
                      <View style={{ flexDirection: 'row', gap: 8 }}>
                        <ActionButton
                          label="Select All Eligible"
                          variant="outline"
                          onPress={() => setSelectedPrepareIds(prepareList.map((p) => p.userId))}
                          style={{ flex: 1, paddingVertical: 7 }}
                        />
                        {canDismissPreparedRun ? (
                          <ActionButton
                            label="Dismiss"
                            variant="outline"
                            onPress={() => dismissPreparedRun(run.id)}
                            style={{ paddingVertical: 7, paddingHorizontal: 14 }}
                          />
                        ) : null}
                      </View>
                    </CardSurface>
                  );
                })}
              </View>
            ) : null}

            <View style={styles.listHeadRow}>
              <Text style={styles.sectionLabel}>
                SA / BSA USERS LIST ({filteredSaBsaList.length})
              </Text>
              <Text style={styles.personSub}>Tap ▾ to view module breakdown</Text>
            </View>

            {filteredSaBsaList.length === 0 ? (
              <CardSurface style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No users in this status</Text>
                <Text style={styles.emptySub}>Tap All Users or another KPI card above to view recipients.</Text>
              </CardSurface>
            ) : (
              filteredSaBsaList.map((p) => {
                if (isSuperAdmin) {
                  const selectable = isSelectableForSuperAdminDecision(p.status);
                  return renderPersonCard(
                    p,
                    selectable,
                    selectedReviewIds.includes(p.userId),
                    selectable ? () => toggleId(selectedReviewIds, setSelectedReviewIds, p.userId) : undefined,
                  );
                }
                const selectable = isSelectableForSubmit(p.status);
                return renderPersonCard(
                  p,
                  selectable,
                  selectedPrepareIds.includes(p.userId),
                  selectable ? () => toggleId(selectedPrepareIds, setSelectedPrepareIds, p.userId) : undefined,
                );
              })
            )}
          </>
        ) : null}

        {resolvedTab === 'review' ? (
          <>
            {reviewList.length > 0 ? (
              <CardSurface style={{ gap: 10 }}>
                <Text style={styles.sectionLabel}>DECISION NOTE (OPTIONAL)</Text>
                <TextInput
                  value={decisionNote}
                  onChangeText={setDecisionNote}
                  placeholder="Add verification or rejection reason..."
                  placeholderTextColor={FEColors.textSubtle}
                  style={styles.textInput}
                />
                {capabilities.payoutsDecide ? (
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <ActionButton
                      label={`Approve (${selectedReviewIds.length || reviewList.length})`}
                      onPress={() =>
                        handleApproveReview(
                          selectedReviewIds.length > 0
                            ? selectedReviewIds
                            : reviewList.map((p) => p.userId),
                        )
                      }
                      style={{ flex: 1 }}
                    />
                    <ActionButton
                      label={`Hold (${
                        selectedReviewIds.length > 0
                          ? superAdminSelectedRequestedCount
                          : reviewList.filter((p) => p.status === 'requested').length
                      })`}
                      variant="outline"
                      disabled={
                        selectedReviewIds.length > 0
                          ? superAdminSelectedRequestedCount === 0
                          : !reviewList.some((p) => p.status === 'requested')
                      }
                      onPress={() =>
                        handleHoldReview(
                          selectedReviewIds.length > 0
                            ? selectedReviewIds
                            : reviewList.map((p) => p.userId),
                        )
                      }
                      style={{ flex: 1 }}
                    />
                    <ActionButton
                      label={`Reject (${selectedReviewIds.length || reviewList.length})`}
                      variant="danger"
                      onPress={() =>
                        setRejectModalIds(
                          selectedReviewIds.length > 0
                            ? selectedReviewIds
                            : reviewList.map((p) => p.userId),
                        )
                      }
                      style={{ flex: 1 }}
                    />
                  </View>
                ) : (
                  <Text style={styles.personSub}>Read-only review queue (requires SuperAdmin approve permission).</Text>
                )}
              </CardSurface>
            ) : null}

            {reviewList.length === 0 ? (
              <CardSurface style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>Review queue cleared</Text>
                <Text style={styles.emptySub}>Submit users from SA/BSA List to review them here.</Text>
              </CardSurface>
            ) : (
              reviewList.map((p) =>
                renderPersonCard(
                  p,
                  true,
                  selectedReviewIds.includes(p.userId),
                  () => toggleId(selectedReviewIds, setSelectedReviewIds, p.userId),
                  capabilities.payoutsDecide ? (
                    <View style={styles.rowActions}>
                      <ActionButton
                        label="Approve"
                        variant="outline"
                        onPress={() => handleApproveReview([p.userId])}
                        style={{ flex: 1, paddingVertical: 7 }}
                      />
                      {p.status === 'requested' ? (
                        <ActionButton
                          label="Hold"
                          variant="outline"
                          onPress={() => handleHoldReview([p.userId])}
                          style={{ flex: 1, paddingVertical: 7 }}
                        />
                      ) : null}
                      <ActionButton
                        label="Reject"
                        variant="danger"
                        onPress={() => setRejectModalIds([p.userId])}
                        style={{ flex: 1, paddingVertical: 7 }}
                      />
                    </View>
                  ) : undefined,
                ),
              )
            )}
          </>
        ) : null}

        {resolvedTab === 'confirm' ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              <FilterChip
                label="All Confirmable"
                active={confirmStageFilter === 'all'}
                onPress={() => setConfirmStageFilter('all')}
              />
              <FilterChip
                label="Approved"
                active={confirmStageFilter === 'approved'}
                onPress={() => setConfirmStageFilter('approved')}
              />
              <FilterChip
                label="Payment Waiting"
                active={confirmStageFilter === 'payment_waiting'}
                onPress={() => setConfirmStageFilter('payment_waiting')}
              />
            </ScrollView>

            {confirmList.length > 0 ? (
              <CardSurface style={{ gap: 10 }}>
                <Text style={styles.sectionLabel}>SETTLEMENT ACTIONS</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {capabilities.payoutsExport ? (
                    <ActionButton
                      label="Export Payout Sheet"
                      variant="outline"
                      icon="download-outline"
                      onPress={handleDownloadSheet}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                  {capabilities.payoutsSettle ? (
                    <ActionButton
                      label="Confirm UTR Paid"
                      icon="checkmark-done-outline"
                      onPress={() => setUtrModalOpen(true)}
                      style={{ flex: 1 }}
                    />
                  ) : null}
                </View>
              </CardSurface>
            ) : null}

            {confirmList.length === 0 ? (
              <CardSurface style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No approved payments waiting</Text>
                <Text style={styles.emptySub}>Approve requests in the Review tab to export sheets and settle UTRs.</Text>
              </CardSurface>
            ) : (
              confirmList.map((p) =>
                renderPersonCard(
                  p,
                  true,
                  selectedConfirmIds.includes(p.userId),
                  () => toggleId(selectedConfirmIds, setSelectedConfirmIds, p.userId),
                ),
              )
            )}
          </>
        ) : null}

        {resolvedTab === 'overview' ? (
          <>
            <View style={styles.overviewGrid}>
              {overviewBuckets.map((b) => (
                <CardSurface key={b.key} style={styles.overviewCard}>
                  <StatusPill label={b.meta.label} tone={b.meta.tone} />
                  <Text style={styles.overviewValue}>{formatINR(b.total)}</Text>
                  <Text style={styles.overviewCount}>{b.count} recipient(s)</Text>
                </CardSurface>
              ))}
            </View>

            <SegmentedTabs<'people' | 'requests'>
              value={overviewMode}
              onChange={setOverviewMode}
              items={[
                { key: 'people', label: 'All People' },
                { key: 'requests', label: 'Status Buckets' },
              ]}
            />

            {overviewMode === 'people'
              ? scopedPayoutPeople.map((p) => renderPersonCard(p, false, false))
              : overviewBuckets
                .filter((b) => b.items.length > 0)
                .map((b) => (
                  <View key={b.key} style={{ gap: 8 }}>
                    <Text style={styles.sectionLabel}>
                      {b.meta.label.toUpperCase()} ({b.count})
                    </Text>
                    {b.items.map((p) => renderPersonCard(p, false, false))}
                  </View>
                ))}
          </>
        ) : null}
      </ScrollView>

      {/* Reject Reason Confirmation */}
      <BottomSheetModal
        visible={!!rejectModalIds}
        title="Reject Payout Request"
        subtitle="Provide a clear reason returned to the Prepare queue."
        onClose={() => setRejectModalIds(null)}
      >
        <View style={{ gap: 12 }}>
          <TextInput
            value={decisionNote}
            onChangeText={setDecisionNote}
            placeholder="Reason (e.g. Awaiting DMS invoice copy)"
            placeholderTextColor={FEColors.textSubtle}
            style={styles.textInput}
          />
          <ActionButton label="Confirm Reject" variant="danger" onPress={handleConfirmReject} />
        </View>
      </BottomSheetModal>

      {/* Upload UTR Excel Sheet Modal */}
      <BottomSheetModal
        visible={uploadExcelOpen}
        title="Upload External Payment UTR Excel"
        subtitle="Simulates uploading the external team Excel (.xlsx/.csv) with Paid status & UTR per user."
        onClose={() => setUploadExcelOpen(false)}
      >
        <View style={{ gap: 10, paddingBottom: 18 }}>
          {settleableList.map((p, idx) => (
            <View key={p.userId} style={styles.excelRowCard}>
              <View style={styles.rowBetween}>
                <Text style={styles.personName}>
                  #{p.userId} · {p.name} ({p.empId})
                </Text>
                <StatusPill label="Paid" tone="emerald" />
              </View>
              <Text style={styles.personSub}>
                {p.branchName} · {formatINR(p.amount)}
              </Text>
              <TextInput
                value={excelUtrDrafts[p.userId] ?? `UTR261207${String(101 + idx).padStart(3, '0')}`}
                onChangeText={(txt) => setExcelUtrDrafts((prev) => ({ ...prev, [p.userId]: txt }))}
                placeholder="UTR Reference Number"
                placeholderTextColor={FEColors.textSubtle}
                style={styles.textInput}
              />
            </View>
          ))}
          <ActionButton
            label={`Confirm Upload & Mark ${settleableList.length} Paid`}
            icon="cloud-upload-outline"
            onPress={handleConfirmUploadExcel}
          />
        </View>
      </BottomSheetModal>

      {/* UTR Confirmation Modal */}
      <BottomSheetModal
        visible={utrModalOpen}
        title="Confirm Bank Settlement"
        subtitle={`Marks ${selectedConfirmIds.length > 0 ? selectedConfirmIds.length : confirmList.length
          } recipient(s) as Paid with UTR reference.`}
        onClose={() => setUtrModalOpen(false)}
      >
        <View style={{ gap: 12 }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Bank UTR / Transaction Reference</Text>
            <TextInput
              value={utrInput}
              onChangeText={setUtrInput}
              placeholder="UTR2612038841"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <ActionButton label="Mark as Paid" onPress={handleConfirmUtr} />
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: FEColors.background,
  },
  content: {
    padding: FESpacing.lg,
    gap: 12,
    paddingBottom: 32,
  },
  guideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: FERadius.full,
    backgroundColor: FEColors.primarySoftBg,
    borderWidth: 1,
    borderColor: FEColors.primarySoftBorder,
  },
  guideBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.primary,
  },
  guideHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dismissText: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  guideStep: {
    fontSize: 12,
    color: FEColors.textSecondary,
    lineHeight: 18,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: FERadius.md,
    backgroundColor: FEColors.successBg,
    borderWidth: 1,
    borderColor: FEColors.successBorder,
  },
  bannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.successText,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: FEColors.textMuted,
  },
  runTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  runDates: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  listHeadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  linkAction: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  cardSelected: {
    borderColor: FEColors.primary,
    borderWidth: 1.5,
  },
  personTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: FEColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: FEColors.primary,
    borderColor: FEColors.primary,
  },
  personTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  personName: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  personEmp: {
    fontSize: 11,
    fontWeight: '600',
    color: FEColors.textMuted,
  },
  personSub: {
    fontSize: 12,
    color: FEColors.textMuted,
  },
  personAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  breakdownWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  breakdownChip: {
    backgroundColor: FEColors.muted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: FERadius.sm,
    borderWidth: 1,
    borderColor: FEColors.border,
  },
  breakdownText: {
    fontSize: 11,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  noteLine: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 11,
    color: FEColors.textMuted,
  },
  updatedAtText: {
    fontSize: 11,
    color: FEColors.textSubtle,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  actionFooterCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerCount: {
    fontSize: 12,
    color: FEColors.textMuted,
    fontWeight: '600',
  },
  footerAmount: {
    fontSize: 16,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  textInput: {
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: FEColors.textPrimary,
  },
  chipRow: {
    gap: 8,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  overviewCard: {
    width: '48%',
    gap: 6,
    alignItems: 'flex-start',
  },
  overviewValue: {
    fontSize: 17,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  overviewCount: {
    fontSize: 12,
    color: FEColors.textMuted,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 4,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  emptySub: {
    fontSize: 12,
    color: FEColors.textMuted,
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textSecondary,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kpiChipCard: {
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 112,
    gap: 4,
    alignItems: 'flex-start',
  },
  kpiChipCardActive: {
    borderColor: FEColors.primary,
    backgroundColor: FEColors.primarySoftBg,
  },
  kpiChipLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: FEColors.textSecondary,
  },
  kpiChipCount: {
    fontSize: 16,
    fontWeight: '800',
    color: FEColors.textPrimary,
    marginTop: 2,
  },
  kpiChipVal: {
    fontSize: 11,
    fontWeight: '600',
    color: FEColors.textMuted,
  },
  topActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  collapseToggle: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  collapseToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.primary,
  },
  moduleDropdownBox: {
    marginTop: 8,
    backgroundColor: FEColors.background,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 4,
  },
  moduleDropRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  moduleDropName: {
    flex: 1.4,
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textPrimary,
  },
  moduleDropLeads: {
    flex: 1,
    fontSize: 11,
    color: FEColors.textMuted,
    textAlign: 'center',
  },
  moduleDropAmt: {
    flex: 0.9,
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textSecondary,
    textAlign: 'right',
  },
  moduleDropTotalRow: {
    borderBottomWidth: 0,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
    marginTop: 2,
    paddingTop: 6,
  },
  moduleDropTotalLabel: {
    flex: 1.4,
    fontSize: 12,
    fontWeight: '800',
    color: FEColors.textPrimary,
  },
  moduleDropTotalVal: {
    flex: 0.9,
    fontSize: 13,
    fontWeight: '800',
    color: FEColors.primaryHover,
    textAlign: 'right',
  },
  excelRowCard: {
    gap: 6,
    padding: 10,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    backgroundColor: FEColors.background,
  },
});
