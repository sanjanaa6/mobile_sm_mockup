import {
  ActionButton,
  BottomSheetModal,
  CardSurface,
  FilterChip,
  ScreenHeader,
  StatusPill,
  type PillTone,
} from '@/components/ui/MobilePrimitives';
import {
  assignLeadPic,
  updateLeadDetails,
  updateLeadStatus,
  updateLeadSubmoduleDetails,
  type LeadStatusKey,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const leadTone = (s: LeadStatusKey): PillTone => {
  if (s === 'Qualified') return 'red';
  if (s === 'Follow Up') return 'orange';
  if (s === 'Confirmed') return 'emerald';
  if (s === 'Converted') return 'teal';
  if (s === 'Cold') return 'blue';
  if (s === 'Out of Reach') return 'indigo';
  if (s === 'Lead Lost' || s === 'Closed') return 'rose';
  return 'neutral';
};

const EDIT_STATUSES: LeadStatusKey[] = [
  'Qualified',
  'Follow Up',
  'Confirmed',
  'Converted',
  'Out of Reach',
  'Lead Lost',
  'Closed',
];

export function LeadDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { store, capabilities, liveUser, leads: scopedLeads } = useAdminScope();

  const lead = params.id
    ? scopedLeads.find((l) => l.id === Number(params.id))
    : scopedLeads[0];

  const picCandidates = useMemo(() => {
    if (!lead) return [];
    return store.users.filter(
      (u) =>
        u.isActive &&
        u.systemRole === 'PIC' &&
        u.branchIds.includes(lead.branchId) &&
        u.submodules.includes(lead.submodule),
    );
  }, [store.users, lead]);

  const [statusSheet, setStatusSheet] = useState(false);
  const [historySheet, setHistorySheet] = useState(false);
  const [assignSheet, setAssignSheet] = useState(false);
  const [editSheet, setEditSheet] = useState<'car' | 'customer' | 'notes' | 'submodule' | null>(null);

  const [draftStatus, setDraftStatus] = useState<LeadStatusKey>(lead?.status ?? 'Qualified');
  const [draftRevenue, setDraftRevenue] = useState(String(lead?.revenueGenerated ?? lead?.potentialRevenue ?? 0));
  const [draftFollowUp, setDraftFollowUp] = useState(lead?.followUpDate ?? '');
  const [draftReason, setDraftReason] = useState(lead?.updateReason ?? '');
  const [draftNotes, setDraftNotes] = useState(lead?.notes ?? '');

  const [draftReg, setDraftReg] = useState(lead?.registrationNumber ?? '');
  const [draftModel, setDraftModel] = useState(lead?.model ?? '');
  const [draftCustName, setDraftCustName] = useState(lead?.customerName ?? '');
  const [draftCustPhone, setDraftCustPhone] = useState(lead?.customerPhone ?? '');
  const [draftCustEmail, setDraftCustEmail] = useState(lead?.customerEmail ?? '');
  const [draftSubDetails, setDraftSubDetails] = useState<Record<string, string>>(lead?.submoduleDetails ?? {});

  const isLocked = lead ? lead.status === 'Converted' && lead.revenueGenerated !== null : true;

  if (!capabilities.leadsRead) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Lead Restricted" subtitle="Access not enabled" onBack={() => router.back()} />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Lead Details is not enabled for this role.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  if (!lead) {
    return (
      <View style={styles.container}>
        <ScreenHeader title="Lead Restricted" subtitle="Outside module or branch scope" onBack={() => router.back()} />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              This lead is not accessible within your assigned branch/module scope.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  const openStatusSheet = () => {
    setDraftStatus(lead.status);
    setDraftRevenue(String(lead.revenueGenerated ?? lead.potentialRevenue));
    setDraftFollowUp(lead.followUpDate ?? '');
    setDraftReason(lead.updateReason ?? '');
    setDraftNotes(lead.notes);
    setStatusSheet(true);
  };

  const handleSaveStatus = () => {
    const rev =
      draftStatus === 'Converted' || draftStatus === 'Confirmed'
        ? Number(draftRevenue) || lead.potentialRevenue
        : null;
    updateLeadStatus(lead.id, {
      status: draftStatus,
      revenueGenerated: rev,
      followUpDate: draftFollowUp.trim() || null,
      updateReason: draftReason.trim() || null,
      notes: draftNotes,
    });
    setStatusSheet(false);
  };

  const openEditSheet = (kind: 'car' | 'customer' | 'notes' | 'submodule') => {
    setDraftReg(lead.registrationNumber);
    setDraftModel(lead.model);
    setDraftCustName(lead.customerName);
    setDraftCustPhone(lead.customerPhone);
    setDraftCustEmail(lead.customerEmail);
    setDraftNotes(lead.notes);
    setDraftSubDetails({ ...lead.submoduleDetails });
    setEditSheet(kind);
  };

  const handleSaveEdit = () => {
    if (editSheet === 'car') {
      updateLeadDetails(lead.id, {
        registrationNumber: draftReg.trim().toUpperCase(),
        model: draftModel.trim(),
      });
    } else if (editSheet === 'customer') {
      updateLeadDetails(lead.id, {
        customerName: draftCustName.trim(),
        customerPhone: draftCustPhone.trim(),
        customerEmail: draftCustEmail.trim(),
      });
    } else if (editSheet === 'notes') {
      updateLeadDetails(lead.id, { notes: draftNotes });
    } else if (editSheet === 'submodule') {
      updateLeadSubmoduleDetails(lead.id, draftSubDetails, liveUser?.name ?? 'Admin');
    }
    setEditSheet(null);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={`Lead #${lead.id}`}
        subtitle={`${lead.registrationNumber} · ${lead.submodule}`}
        onBack={() => router.back()}
        rightAction={<StatusPill label={lead.status} tone={leadTone(lead.status)} />}
      />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Read-only Purpose of Visit + Assigned PIC Bar */}
        <View style={styles.purposeBar}>
          <Text style={styles.purposeLabel}>Purpose of Visit:</Text>
          <Text style={styles.purposeVal}>{lead.purposeOfVisit}</Text>
        </View>

        <CardSurface style={{ paddingVertical: 10 }}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.kicker}>ASSIGNED PIC</Text>
              <Text style={styles.purposeVal}>{lead.assignedPic ?? 'Unassigned'}</Text>
            </View>
            {capabilities.leadsAssign ? (
              <ActionButton
                label="Assign PIC"
                variant="outline"
                icon="person-add-outline"
                onPress={() => setAssignSheet(true)}
                style={styles.miniBtn}
              />
            ) : null}
          </View>
        </CardSurface>

        {/* Primary Action Row */}
        <View style={styles.actionRow}>
          <ActionButton
            label={isLocked ? 'Status Locked' : !capabilities.leadsUpdate ? 'View Only' : 'Update Status'}
            icon="create-outline"
            disabled={isLocked || !capabilities.leadsUpdate}
            onPress={openStatusSheet}
            style={{ flex: 1 }}
          />
          {capabilities.leadsUpdate ? (
            <ActionButton
              label="Notes"
              icon="document-text-outline"
              variant="outline"
              onPress={() => openEditSheet('notes')}
            />
          ) : null}
          <ActionButton
            label="History"
            icon="time-outline"
            variant="outline"
            onPress={() => setHistorySheet(true)}
          />
        </View>

        {/* Revenue Card */}
        <CardSurface>
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.kicker}>REVENUE GENERATED</Text>
              <Text style={styles.revValue}>
                {lead.revenueGenerated !== null
                  ? `₹${lead.revenueGenerated.toLocaleString('en-IN')}`
                  : 'Pending conversion'}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.kicker}>EST. POTENTIAL</Text>
              <Text style={styles.estValue}>
                ₹{lead.potentialRevenue.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
          {lead.notes ? (
            <View style={styles.noteBox}>
              <Text style={styles.noteText}>{lead.notes}</Text>
            </View>
          ) : null}
        </CardSurface>

        {/* Car Details Card */}
        <CardSurface>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeading}>Car Details</Text>
            {capabilities.leadsUpdate ? (
              <ActionButton
                label="Edit Car"
                variant="outline"
                onPress={() => openEditSheet('car')}
                style={styles.miniBtn}
              />
            ) : null}
          </View>
          <View style={styles.detailGrid}>
            <Text style={styles.detailRow}>Reg. Number: {lead.registrationNumber}</Text>
            <Text style={styles.detailRow}>Make / Model: {lead.make} {lead.model}</Text>
            <Text style={styles.detailRow}>Fuel / Color: {lead.fuelType} · {lead.color}</Text>
            <Text style={styles.detailRow}>VIN: {lead.vin} · Reg: {lead.registeredDate}</Text>
          </View>
        </CardSurface>

        {/* Customer Details Card */}
        <CardSurface>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeading}>Customer Details</Text>
            {capabilities.leadsUpdate ? (
              <ActionButton
                label="Edit Contact"
                variant="outline"
                onPress={() => openEditSheet('customer')}
                style={styles.miniBtn}
              />
            ) : null}
          </View>
          <View style={styles.detailGrid}>
            <Text style={styles.detailRow}>Name: {lead.customerName}</Text>
            <Text style={styles.detailRow}>Phone: {lead.customerPhone}</Text>
            <Text style={styles.detailRow}>Email: {lead.customerEmail}</Text>
          </View>
        </CardSurface>

        {/* Dynamic Submodule Specific Card */}
        <CardSurface>
          <View style={styles.rowBetween}>
            <Text style={styles.cardHeading}>
              {lead.submodule === 'Dent' ? 'Damage Details (4-Angle Inspection)' : `${lead.submodule} Details`}
            </Text>
            {capabilities.leadsUpdate ? (
              <ActionButton
                label={lead.submodule === 'Dent' ? 'Edit Damage' : `Edit ${lead.submodule}`}
                variant="outline"
                onPress={() => openEditSheet('submodule')}
                style={styles.miniBtn}
              />
            ) : null}
          </View>
          {lead.submodule === 'Dent' ? (
            <View style={{ gap: 8, marginTop: 10 }}>
              <View style={styles.dentGrid}>
                {(['Front View', 'Right View', 'Left View', 'Rear View'] as const).map((viewKey) => {
                  const val = lead.submoduleDetails[viewKey] ?? 'No Damage';
                  const hasDmg = val.toLowerCase().includes('damaged');
                  return (
                    <View
                      key={viewKey}
                      style={[styles.dentCard, hasDmg ? styles.dentCardDamaged : styles.dentCardClean]}
                    >
                      <Text style={styles.dentViewLabel}>{viewKey}</Text>
                      <StatusPill label={hasDmg ? 'Damaged' : 'No Damage'} tone={hasDmg ? 'danger' : 'success'} />
                      {hasDmg ? (
                        <Text style={styles.dentPanelText} numberOfLines={2}>
                          {val.replace(/^Damaged\s*·\s*/i, '')}
                        </Text>
                      ) : null}
                    </View>
                  );
                })}
              </View>
              {Object.entries(lead.submoduleDetails)
                .filter(([k]) => !['Front View', 'Right View', 'Left View', 'Rear View'].includes(k))
                .map(([k, v]) => (
                  <View key={k} style={styles.kvRow}>
                    <Text style={styles.kLabel}>{k}</Text>
                    <Text style={styles.vLabel}>{v}</Text>
                  </View>
                ))}
            </View>
          ) : (
            <View style={styles.detailGrid}>
              {Object.entries(lead.submoduleDetails).map(([k, v]) => (
                <View key={k} style={styles.kvRow}>
                  <Text style={styles.kLabel}>{k}</Text>
                  <Text style={styles.vLabel}>{v}</Text>
                </View>
              ))}
            </View>
          )}
        </CardSurface>
      </ScrollView>

      {/* Update Status Modal */}
      <BottomSheetModal
        visible={statusSheet}
        title="Update Lead Status"
        subtitle={`Lead #${lead.id} (${lead.registrationNumber})`}
        onClose={() => setStatusSheet(false)}
      >
        <Text style={styles.label}>Status</Text>
        <View style={styles.wrapRow}>
          {EDIT_STATUSES.map((st) => (
            <FilterChip
              key={st}
              label={st}
              active={draftStatus === st}
              onPress={() => setDraftStatus(st)}
            />
          ))}
        </View>

        <Text style={styles.label}>Revenue Generated (INR)</Text>
        <TextInput
          value={draftRevenue}
          onChangeText={setDraftRevenue}
          keyboardType="numeric"
          style={styles.input}
        />

        <Text style={styles.label}>Follow-up Date (YYYY-MM-DD)</Text>
        <TextInput
          value={draftFollowUp}
          onChangeText={setDraftFollowUp}
          placeholder="2026-12-10"
          placeholderTextColor={FEColors.textSubtle}
          style={styles.input}
        />

        <Text style={styles.label}>Update Reason / Remarks</Text>
        <TextInput
          value={draftReason}
          onChangeText={setDraftReason}
          placeholder="Reason for status update..."
          placeholderTextColor={FEColors.textSubtle}
          style={styles.input}
        />

        <Text style={styles.label}>Notes</Text>
        <TextInput
          value={draftNotes}
          onChangeText={setDraftNotes}
          multiline
          style={[styles.input, { minHeight: 64 }]}
        />

        <ActionButton
          label="Save Status Update"
          onPress={handleSaveStatus}
          style={{ marginTop: 14, marginBottom: 18 }}
        />
      </BottomSheetModal>

      {/* Lead History Drawer Modal */}
      <BottomSheetModal
        visible={historySheet}
        title="Lead History"
        subtitle={`Timeline for Lead #${lead.id}`}
        onClose={() => setHistorySheet(false)}
      >
        <View style={{ gap: 10, paddingBottom: 18 }}>
          {lead.history.map((h) => (
            <View key={h.id} style={styles.historyRow}>
              <Text style={styles.historySummary}>{h.summary}</Text>
              <Text style={styles.historyMeta}>
                {h.actor} · {h.at}
              </Text>
            </View>
          ))}
        </View>
      </BottomSheetModal>

      {/* Edit Car / Customer / Notes / Submodule */}
      <BottomSheetModal
        visible={editSheet !== null}
        title={
          editSheet === 'car'
            ? 'Edit / Replace Car Details'
            : editSheet === 'customer'
              ? 'Edit Customer Details'
              : editSheet === 'submodule'
                ? `Edit ${lead.submodule} Details`
                : 'Edit Lead Notes'
        }
        onClose={() => setEditSheet(null)}
      >
        {editSheet === 'car' && (
          <>
            <Text style={styles.label}>Registration Number (Replaces vehicle if changed)</Text>
            <TextInput value={draftReg} onChangeText={setDraftReg} style={styles.input} />
            <Text style={styles.label}>Model</Text>
            <TextInput value={draftModel} onChangeText={setDraftModel} style={styles.input} />
          </>
        )}
        {editSheet === 'customer' && (
          <>
            <Text style={styles.label}>Customer Name</Text>
            <TextInput value={draftCustName} onChangeText={setDraftCustName} style={styles.input} />
            <Text style={styles.label}>Phone</Text>
            <TextInput value={draftCustPhone} onChangeText={setDraftCustPhone} style={styles.input} />
            <Text style={styles.label}>Email</Text>
            <TextInput value={draftCustEmail} onChangeText={setDraftCustEmail} style={styles.input} />
          </>
        )}
        {editSheet === 'notes' && (
          <>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              value={draftNotes}
              onChangeText={setDraftNotes}
              multiline
              style={[styles.input, { minHeight: 90 }]}
            />
          </>
        )}
        {editSheet === 'submodule' && lead.submodule === 'Insurance' && (
          <>
            <Text style={styles.label}>Insurance Provider</Text>
            <TextInput
              value={draftSubDetails.Provider ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, Provider: t }))}
              style={styles.input}
            />
            <Text style={styles.label}>Insurance Policy Number</Text>
            <TextInput
              value={draftSubDetails['Policy Number'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'Policy Number': t }))}
              style={styles.input}
            />
            <Text style={styles.label}>First Party Expiry Date (YYYY-MM-DD)</Text>
            <TextInput
              value={draftSubDetails['First Party Expiry'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'First Party Expiry': t }))}
              style={styles.input}
            />
            <Text style={styles.label}>Third Party Expiry Date (YYYY-MM-DD)</Text>
            <TextInput
              value={draftSubDetails['Third Party Expiry'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'Third Party Expiry': t }))}
              style={styles.input}
            />
            <Text style={styles.label}>Insurance Protect</Text>
            <View style={styles.wrapRow}>
              {(['Toyota Protect', 'Non Toyota Protect'] as const).map((opt) => (
                <FilterChip
                  key={opt}
                  label={opt}
                  active={draftSubDetails['Insurance Protect'] === opt}
                  onPress={() => setDraftSubDetails((p) => ({ ...p, 'Insurance Protect': opt }))}
                />
              ))}
            </View>
          </>
        )}
        {editSheet === 'submodule' && lead.submodule === 'Dent' && (
          <>
            <Text style={styles.label}>Max Severity</Text>
            <View style={styles.wrapRow}>
              {(['Major', 'Medium', 'Minor'] as const).map((sev) => (
                <FilterChip
                  key={sev}
                  label={sev}
                  active={draftSubDetails['Max Severity'] === sev}
                  onPress={() => setDraftSubDetails((p) => ({ ...p, 'Max Severity': sev }))}
                />
              ))}
            </View>
            <Text style={styles.label}>Damage Panels</Text>
            <TextInput
              value={draftSubDetails['Damage Panels'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'Damage Panels': t }))}
              style={styles.input}
            />
            <Text style={styles.label}>Citation / Damage Note</Text>
            <TextInput
              value={draftSubDetails.Citation ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, Citation: t }))}
              style={styles.input}
            />
            <Text style={styles.label}>Estimate Amount</Text>
            <TextInput
              value={draftSubDetails['Estimate Amount'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'Estimate Amount': t }))}
              style={styles.input}
            />
          </>
        )}
        {editSheet === 'submodule' && (lead.submodule === 'Emission' || lead.submodule === 'FC') && (
          <>
            <Text style={styles.label}>{lead.submodule === 'FC' ? 'Fitness Certificate' : 'PUC'} Expiry Date (YYYY-MM-DD)</Text>
            <TextInput
              value={draftSubDetails['Expiry Date'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'Expiry Date': t }))}
              style={styles.input}
            />
          </>
        )}
        {editSheet === 'submodule' && lead.submodule === 'Battery' && (
          <>
            <Text style={styles.label}>Registration Date (Read-only)</Text>
            <TextInput
              value={draftSubDetails['Registration Date'] ?? lead.registeredDate}
              editable={false}
              style={[styles.input, { backgroundColor: FEColors.muted, color: FEColors.textMuted }]}
            />
            <Text style={styles.label}>Battery Expiry Date (YYYY-MM-DD)</Text>
            <TextInput
              value={draftSubDetails['Expiry Date'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'Expiry Date': t }))}
              style={styles.input}
            />
          </>
        )}
        {editSheet === 'submodule' && lead.submodule === 'Extended Warranty' && (
          <>
            <Text style={styles.label}>OE Warranty Expiry Date (YYYY-MM-DD)</Text>
            <TextInput
              value={draftSubDetails['OE Warranty Expiry'] ?? ''}
              onChangeText={(t) => setDraftSubDetails((p) => ({ ...p, 'OE Warranty Expiry': t }))}
              style={styles.input}
            />
          </>
        )}
        <ActionButton
          label="Save Changes"
          onPress={handleSaveEdit}
          style={{ marginTop: 14, marginBottom: 18 }}
        />
      </BottomSheetModal>

      {/* Assign Secondary / Branch PIC Sheet */}
      <BottomSheetModal
        visible={assignSheet}
        title="Assign Lead PIC"
        subtitle={`${lead.branchName.replace('Nandi Toyota ', '')} · ${lead.submodule}`}
        onClose={() => setAssignSheet(false)}
      >
        <View style={{ gap: 8, paddingBottom: 16 }}>
          {picCandidates.length === 0 ? (
            <Text style={styles.noteText}>
              No matching PIC found for {lead.branchName} · {lead.submodule}.
            </Text>
          ) : (
            picCandidates.map((pic) => (
              <ActionButton
                key={pic.userId}
                label={`${pic.name} (${pic.roleName})`}
                variant={lead.assignedPic === pic.name ? 'primary' : 'outline'}
                onPress={() => {
                  assignLeadPic(lead.id, pic.name, liveUser?.name ?? 'Admin');
                  setAssignSheet(false);
                }}
              />
            ))
          )}
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: FEColors.background },
  scroll: { padding: FESpacing.lg, paddingBottom: 32, gap: 12 },
  purposeBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: FEColors.infoBg,
    borderWidth: 1,
    borderColor: FEColors.infoBorder,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  purposeLabel: { fontSize: 12, fontWeight: '600', color: FEColors.infoText },
  purposeVal: { fontSize: 12, fontWeight: '700', color: FEColors.textPrimary },
  actionRow: { flexDirection: 'row', gap: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  kicker: { fontSize: 10, fontWeight: '700', color: FEColors.textMuted, letterSpacing: 0.4 },
  revValue: { fontSize: 20, fontWeight: '800', color: '#15803D', marginTop: 2 },
  estValue: { fontSize: 14, fontWeight: '700', color: FEColors.textSecondary, marginTop: 2 },
  noteBox: {
    marginTop: 10,
    backgroundColor: FEColors.background,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    padding: 10,
  },
  noteText: { fontSize: 12, color: FEColors.textSecondary, lineHeight: 18 },
  cardHeading: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  miniBtn: { paddingVertical: 5, paddingHorizontal: 10 },
  detailGrid: { gap: 6, marginTop: 10 },
  detailRow: { fontSize: 13, color: FEColors.textSecondary },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  kLabel: { fontSize: 12, color: FEColors.textMuted },
  vLabel: { fontSize: 12, fontWeight: '700', color: FEColors.textPrimary },
  label: { fontSize: 12, fontWeight: '700', color: FEColors.textSecondary, marginTop: 10, marginBottom: 6 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  input: {
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: FEColors.textPrimary,
  },
  historyRow: {
    backgroundColor: FEColors.background,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    padding: 10,
  },
  historySummary: { fontSize: 13, fontWeight: '600', color: FEColors.textPrimary },
  historyMeta: { fontSize: 11, color: FEColors.textMuted, marginTop: 2 },
  dentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dentCard: {
    width: '48%',
    borderWidth: 1,
    borderRadius: FERadius.md,
    padding: 8,
    gap: 4,
  },
  dentCardDamaged: { borderColor: FEColors.dangerBorder, backgroundColor: FEColors.dangerBg },
  dentCardClean: { borderColor: FEColors.border, backgroundColor: FEColors.background },
  dentViewLabel: { fontSize: 12, fontWeight: '700', color: FEColors.textPrimary },
  dentPanelText: { fontSize: 11, color: FEColors.textSecondary, marginTop: 2 },
});
