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
  const { store, capabilities, liveUser } = useAdminScope();

  const lead = store.leads.find((l) => l.id === Number(params.id)) ?? store.leads[0];

  const picCandidates = useMemo(() => {
    return store.users.filter(
      (u) =>
        u.isActive &&
        u.systemRole === 'PIC' &&
        u.branchIds.includes(lead.branchId) &&
        u.submodules.includes(lead.submodule),
    );
  }, [store.users, lead.branchId, lead.submodule]);

  const [statusSheet, setStatusSheet] = useState(false);
  const [historySheet, setHistorySheet] = useState(false);
  const [assignSheet, setAssignSheet] = useState(false);
  const [editSheet, setEditSheet] = useState<'car' | 'customer' | 'notes' | null>(null);

  const [draftStatus, setDraftStatus] = useState<LeadStatusKey>(lead.status);
  const [draftRevenue, setDraftRevenue] = useState(String(lead.revenueGenerated ?? lead.potentialRevenue));
  const [draftFollowUp, setDraftFollowUp] = useState(lead.followUpDate ?? '');
  const [draftReason, setDraftReason] = useState(lead.updateReason ?? '');
  const [draftNotes, setDraftNotes] = useState(lead.notes);

  const [draftReg, setDraftReg] = useState(lead.registrationNumber);
  const [draftModel, setDraftModel] = useState(lead.model);
  const [draftCustName, setDraftCustName] = useState(lead.customerName);
  const [draftCustPhone, setDraftCustPhone] = useState(lead.customerPhone);
  const [draftCustEmail, setDraftCustEmail] = useState(lead.customerEmail);

  const isLocked = lead.status === 'Converted' && lead.revenueGenerated !== null;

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

  const openEditSheet = (kind: 'car' | 'customer' | 'notes') => {
    setDraftReg(lead.registrationNumber);
    setDraftModel(lead.model);
    setDraftCustName(lead.customerName);
    setDraftCustPhone(lead.customerPhone);
    setDraftCustEmail(lead.customerEmail);
    setDraftNotes(lead.notes);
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
          <Text style={styles.cardHeading}>{lead.submodule} Details</Text>
          <View style={styles.detailGrid}>
            {Object.entries(lead.submoduleDetails).map(([k, v]) => (
              <View key={k} style={styles.kvRow}>
                <Text style={styles.kLabel}>{k}</Text>
                <Text style={styles.vLabel}>{v}</Text>
              </View>
            ))}
          </View>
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

      {/* Edit Car / Customer / Notes */}
      <BottomSheetModal
        visible={editSheet !== null}
        title={
          editSheet === 'car'
            ? 'Edit / Replace Car Details'
            : editSheet === 'customer'
              ? 'Edit Customer Details'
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
});
