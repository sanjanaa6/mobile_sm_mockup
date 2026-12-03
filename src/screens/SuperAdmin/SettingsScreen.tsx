import {
  ActionButton,
  BottomSheetModal,
  CardSurface,
  FilterChip,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import {
  addPurposeOfVisit,
  togglePurposeOfVisit,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

export function SettingsScreen() {
  const router = useRouter();
  const { store, canAccessSettings, liveRole } = useAdminScope();
  const [modalOpen, setModalOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [visibleTo, setVisibleTo] = useState<'Both' | 'SA' | 'BSA'>('Both');

  const handleAdd = () => {
    if (!reason.trim()) return;
    addPurposeOfVisit(reason, visibleTo);
    setReason('');
    setVisibleTo('Both');
    setModalOpen(false);
  };

  if (!canAccessSettings) {
    return (
      <View style={styles.root}>
        <ScreenHeader
          title="Settings Restricted"
          subtitle={`${liveRole?.name ?? 'Branch Admin'} cannot access Org Settings`}
          onBack={() => router.back()}
        />
        <View style={{ padding: FESpacing.lg, gap: 12 }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Purpose of Visit Settings is restricted to SuperAdmin only.
            </Text>
          </CardSurface>
          <ActionButton label="Go Back" variant="outline" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Visit Settings"
        subtitle="Master Purpose of Visit options"
        onBack={() => router.back()}
        rightAction={
          <ActionButton
            label="+ Add Reason"
            onPress={() => setModalOpen(true)}
            style={{ paddingVertical: 7, paddingHorizontal: 11 }}
          />
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <CardSurface style={{ backgroundColor: FEColors.muted }}>
          <Text style={styles.infoText}>
            Configure the Purpose of Visit choices displayed to Service Advisors (SA) and Backend PICs (BSA) during lead inspection and updates.
          </Text>
        </CardSurface>

        {store.purposeOfVisits.map((item) => (
          <CardSurface key={item.id} style={styles.rowCard}>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.reasonTitle}>{item.reason}</Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <StatusPill label={`Visible: ${item.visibleTo}`} tone="neutral" />
                <StatusPill
                  label={item.isActive ? 'Active' : 'Inactive'}
                  tone={item.isActive ? 'success' : 'warning'}
                />
              </View>
            </View>
            <Switch
              value={item.isActive}
              onValueChange={() => togglePurposeOfVisit(item.id)}
              trackColor={{ false: FEColors.borderStrong, true: FEColors.primary }}
            />
          </CardSurface>
        ))}
      </ScrollView>

      <BottomSheetModal
        visible={modalOpen}
        title="Add Purpose of Visit"
        subtitle="Creates an active dropdown reason for selected staff types."
        onClose={() => setModalOpen(false)}
      >
        <View style={{ gap: 14 }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Reason Label *</Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="e.g. Accidental Claim Walk-in"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Visible To</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['Both', 'SA', 'BSA'] as const).map((opt) => (
                <FilterChip
                  key={opt}
                  label={opt}
                  active={visibleTo === opt}
                  onPress={() => setVisibleTo(opt)}
                />
              ))}
            </View>
          </View>
          <ActionButton
            label="Save Reason"
            onPress={handleAdd}
            disabled={!reason.trim()}
          />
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
  infoText: {
    fontSize: 12,
    color: FEColors.textSecondary,
    lineHeight: 18,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  reasonTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textSecondary,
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
});
