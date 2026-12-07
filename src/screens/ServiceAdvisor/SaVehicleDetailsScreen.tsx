import {
  ActionButton,
  CardSurface,
  FilterChip,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import {
  lookupSaVehiclePreview,
  submitServiceAdvisorVisit,
  type SubmoduleName,
} from '@/data/superAdminStore';
import { useServiceAdvisorScope } from '@/hooks/useServiceAdvisorScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const POLICY_SUBMODULES: { name: SubmoduleName; detailKey: 'insurance' | 'fc' | 'emission' }[] = [
  { name: 'Insurance', detailKey: 'insurance' },
  { name: 'FC', detailKey: 'fc' },
  { name: 'Emission', detailKey: 'emission' },
];

const VAS_SUBMODULES: { name: SubmoduleName; detailKey: 'warranty' | 'battery' }[] = [
  { name: 'Extended Warranty', detailKey: 'warranty' },
  { name: 'Battery', detailKey: 'battery' },
];

const DENT_DIRECTIONS = ['Front Bumper', 'Rear Bumper', 'Left Door/Panel', 'Right Fender'];

export function SaVehicleDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ plate?: string; odometer?: string }>();
  const { liveUser, branchId, branchShortName, visitReasons } = useServiceAdvisorScope();

  const plate = (params.plate ?? 'KA01MN4821').toString();
  const odometer = (params.odometer ?? '').toString();

  const preview = useMemo(() => lookupSaVehiclePreview(plate), [plate]);
  const [selectedPurpose, setSelectedPurpose] = useState<string>(
    visitReasons[0]?.reason ?? 'Periodic Maintenance Service',
  );
  const [recommendedSubs, setRecommendedSubs] = useState<SubmoduleName[]>([]);
  const [confirmedSubs, setConfirmedSubs] = useState<SubmoduleName[]>([]);
  const [showDamageCapture, setShowDamageCapture] = useState(false);
  const [dentDirections, setDentDirections] = useState<string[]>([]);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  const existingBySub = useMemo(() => {
    const map = new Map<SubmoduleName, (typeof preview.existingLeads)[number]>();
    preview.existingLeads.forEach((l) => {
      if (!map.has(l.submodule)) map.set(l.submodule, l);
    });
    return map;
  }, [preview]);

  const toggleRecommend = (sm: SubmoduleName) => {
    setRecommendedSubs((prev) =>
      prev.includes(sm) ? prev.filter((x) => x !== sm) : [...prev, sm],
    );
  };

  const toggleConfirm = (sm: SubmoduleName) => {
    setConfirmedSubs((prev) =>
      prev.includes(sm) ? prev.filter((x) => x !== sm) : [...prev, sm],
    );
  };

  const toggleDirection = (dir: string) => {
    setDentDirections((prev) =>
      prev.includes(dir) ? prev.filter((d) => d !== dir) : [...prev, dir],
    );
  };

  const totalActions =
    new Set([...recommendedSubs, ...confirmedSubs, ...(dentDirections.length > 0 ? ['Dent' as SubmoduleName] : [])]).size;

  const handleSubmit = () => {
    if (totalActions === 0) return;
    const res = submitServiceAdvisorVisit({
      preview,
      odometerKm: odometer,
      purposeOfVisit: selectedPurpose,
      confirmedSubmodules: confirmedSubs,
      recommendedSubmodules: recommendedSubs,
      dentDirections,
      actorName: liveUser?.name ?? 'Darshan V L',
      actorUserId: liveUser?.userId ?? 21,
      actorEmpId: liveUser?.empId ?? 'NT-SA-1021',
      branchId,
    });
    setSubmittedNotice(
      `Submitted ${res.createdCount} lead${res.createdCount === 1 ? '' : 's'} (${res.confirmedCount} Confirmed) to ${branchShortName}!`,
    );
    setTimeout(() => router.back(), 650);
  };

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="SA Recommendation"
        subtitle={`${preview.registrationNumber} · ${preview.model}`}
        onBack={() => router.back()}
        rightAction={<StatusPill label={branchShortName} tone="indigo" />}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Vehicle & RC Header */}
        <CardSurface style={{ gap: 10 }}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.plateHeading}>{preview.registrationNumber}</Text>
              <Text style={styles.modelSub}>
                {preview.make} {preview.model} · {preview.fuelType} · {preview.color}
              </Text>
            </View>
            <StatusPill label="RC Pro Verified" tone="success" />
          </View>
          <View style={styles.metaGrid}>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>OWNER</Text>
              <Text style={styles.metaVal} numberOfLines={1}>{preview.customerName}</Text>
            </View>
            <View style={styles.metaBox}>
              <Text style={styles.metaLabel}>ODOMETER</Text>
              <Text style={styles.metaVal}>{odometer ? `${odometer} km` : 'Walk-in Check-in'}</Text>
            </View>
          </View>
          <Text style={styles.historyLine}>Previous Visit: {preview.lastVisitSummary}</Text>
        </CardSurface>

        {/* Purpose of Visit (Live synced from SuperAdmin Settings) */}
        <CardSurface style={{ gap: 8 }}>
          <Text style={styles.sectionTitle}>Purpose of Visit (Live SA List)</Text>
          <View style={styles.wrapRow}>
            {visitReasons.map((vr) => (
              <FilterChip
                key={vr.id}
                label={vr.reason}
                active={selectedPurpose === vr.reason}
                onPress={() => setSelectedPurpose(vr.reason)}
              />
            ))}
          </View>
        </CardSurface>

        {/* Policy Section (Insurance, FC, Emission) */}
        <CardSurface style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Policy & Regulatory (ClickPolicy)</Text>
          {POLICY_SUBMODULES.map(({ name, detailKey }) => {
            const existing = existingBySub.get(name);
            const subInfo =
              detailKey === 'insurance'
                ? `${preview.insuranceProvider} · Exp ${preview.insuranceExpiry}`
                : detailKey === 'fc'
                  ? `Fitness Valid Till ${preview.fcExpiry}`
                  : `PUCC Expiry ${preview.puccExpiry}`;
            const isRec = recommendedSubs.includes(name);
            const isConv = confirmedSubs.includes(name);
            return (
              <View key={name} style={styles.subCard}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.subTitle}>{name}</Text>
                    <Text style={styles.subInfo}>{subInfo}</Text>
                  </View>
                  {existing ? (
                    <StatusPill label={existing.status} tone="indigo" />
                  ) : null}
                </View>
                <View style={styles.btnPair}>
                  <Pressable
                    onPress={() => toggleRecommend(name)}
                    style={[styles.miniBtn, isRec && styles.miniBtnIndigo]}
                  >
                    <Text style={[styles.miniBtnText, isRec && { color: '#FFFFFF' }]}>
                      {isRec ? 'Recommended' : 'Recommend'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => toggleConfirm(name)}
                    style={[styles.miniBtn, isConv && styles.miniBtnGreen]}
                  >
                    <Text style={[styles.miniBtnText, isConv && { color: '#FFFFFF' }]}>
                      {isConv ? 'Convert Marked' : 'Convert Now'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </CardSurface>

        {/* VAS Section (Extended Warranty, Battery) */}
        <CardSurface style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Value-Added Services (VAS)</Text>
          {VAS_SUBMODULES.map(({ name, detailKey }) => {
            const existing = existingBySub.get(name);
            const subInfo =
              detailKey === 'warranty'
                ? preview.warrantyStatus
                : `Battery Age ~${preview.batteryAgeMonths} months`;
            const isRec = recommendedSubs.includes(name);
            const isConv = confirmedSubs.includes(name);
            return (
              <View key={name} style={styles.subCard}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.subTitle}>{name}</Text>
                    <Text style={styles.subInfo}>{subInfo}</Text>
                  </View>
                  {existing ? <StatusPill label={existing.status} tone="indigo" /> : null}
                </View>
                <View style={styles.btnPair}>
                  <Pressable
                    onPress={() => toggleRecommend(name)}
                    style={[styles.miniBtn, isRec && styles.miniBtnIndigo]}
                  >
                    <Text style={[styles.miniBtnText, isRec && { color: '#FFFFFF' }]}>
                      {isRec ? 'Recommended' : 'Recommend'}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => toggleConfirm(name)}
                    style={[styles.miniBtn, isConv && styles.miniBtnGreen]}
                  >
                    <Text style={[styles.miniBtnText, isConv && { color: '#FFFFFF' }]}>
                      {isConv ? 'Convert Marked' : 'Convert Now'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </CardSurface>

        {/* Damage / Dent Inspection */}
        <CardSurface style={{ gap: 10 }}>
          <Pressable
            onPress={() => setShowDamageCapture((prev) => !prev)}
            style={styles.rowBetween}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="camera" size={18} color={FEColors.primary} />
              <Text style={styles.sectionTitle}>Body Damage & Dent Photos</Text>
            </View>
            <Ionicons
              name={showDamageCapture ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={FEColors.textMuted}
            />
          </Pressable>
          {showDamageCapture ? (
            <View style={{ gap: 8 }}>
              <Text style={styles.subInfo}>
                Select damaged panels to capture photos (Dent leads require panel capture):
              </Text>
              <View style={styles.wrapRow}>
                {DENT_DIRECTIONS.map((dir) => (
                  <FilterChip
                    key={dir}
                    label={dir}
                    active={dentDirections.includes(dir)}
                    onPress={() => toggleDirection(dir)}
                  />
                ))}
              </View>
            </View>
          ) : (
            <Text style={styles.subInfo}>Tap to attach exterior panel damage photos.</Text>
          )}
        </CardSurface>

        {submittedNotice ? (
          <CardSurface style={{ backgroundColor: FEColors.successBg, borderColor: FEColors.successBorder }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.successText }}>
              {submittedNotice}
            </Text>
          </CardSurface>
        ) : null}

        <ActionButton
          label={
            totalActions === 0
              ? 'Select a Recommendation or Convert to Submit'
              : dentDirections.length > 0
                ? `Upload & Submit (${totalActions} Lead${totalActions === 1 ? '' : 's'})`
                : `Submit Visit (${totalActions} Lead${totalActions === 1 ? '' : 's'})`
          }
          disabled={totalActions === 0 || !!submittedNotice}
          onPress={handleSubmit}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: FEColors.background },
  content: { padding: FESpacing.lg, gap: 12, paddingBottom: 36 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  plateHeading: { fontSize: 18, fontWeight: '800', color: FEColors.textPrimary },
  modelSub: { fontSize: 12, color: FEColors.textMuted, marginTop: 2 },
  metaGrid: { flexDirection: 'row', gap: 8 },
  metaBox: {
    flex: 1,
    backgroundColor: FEColors.background,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    padding: 9,
  },
  metaLabel: { fontSize: 10, fontWeight: '700', color: FEColors.textMuted },
  metaVal: { fontSize: 12, fontWeight: '700', color: FEColors.textPrimary, marginTop: 2 },
  historyLine: { fontSize: 11, color: FEColors.textSecondary },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  subCard: {
    backgroundColor: FEColors.background,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    padding: 10,
    gap: 8,
  },
  subTitle: { fontSize: 13, fontWeight: '700', color: FEColors.textPrimary },
  subInfo: { fontSize: 11, color: FEColors.textMuted },
  btnPair: { flexDirection: 'row', gap: 8 },
  miniBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    backgroundColor: FEColors.surface,
    alignItems: 'center',
  },
  miniBtnIndigo: {
    backgroundColor: FEColors.primary,
    borderColor: FEColors.primary,
  },
  miniBtnGreen: {
    backgroundColor: FEColors.successText,
    borderColor: FEColors.successText,
  },
  miniBtnText: { fontSize: 12, fontWeight: '700', color: FEColors.textSecondary },
});
