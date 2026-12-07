import {
  ActionButton,
  CardSurface,
  FilterChip,
  KpiTile,
  ScreenHeader,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import {
  SA_SAMPLE_VEHICLES,
  type LeadStatusKey,
} from '@/data/superAdminStore';
import { useServiceAdvisorScope } from '@/hooks/useServiceAdvisorScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

function statusTone(status: LeadStatusKey) {
  if (status === 'Converted' || status === 'Confirmed') return 'success' as const;
  if (status === 'Qualified') return 'indigo' as const;
  if (status === 'Follow Up') return 'warning' as const;
  if (status === 'Lead Lost' || status === 'Out of Reach') return 'danger' as const;
  return 'neutral' as const;
}

export function SaDashboardScreen() {
  const router = useRouter();
  const {
    liveUser,
    liveRole,
    branchShortName,
    mobileEnabled,
    screenEnabled,
    myLeads,
    branchLeads,
  } = useServiceAdvisorScope();

  const [plateQuery, setPlateQuery] = useState('');
  const [odometer, setOdometer] = useState('');
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const [scanIndex, setScanIndex] = useState(0);

  const normalizedQuery = plateQuery.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  const isCheckEnabled = normalizedQuery.length >= 6;

  const suggestions = useMemo(() => {
    if (!normalizedQuery) return [];
    const seen = new Set<string>();
    const results: { plate: string; model: string; owner: string }[] = [];
    for (const v of SA_SAMPLE_VEHICLES) {
      if (v.registrationNumber.includes(normalizedQuery)) {
        seen.add(v.registrationNumber);
        results.push({
          plate: v.registrationNumber,
          model: `${v.make} ${v.model}`,
          owner: v.customerName,
        });
      }
    }
    for (const l of branchLeads) {
      if (!seen.has(l.registrationNumber) && l.registrationNumber.includes(normalizedQuery)) {
        seen.add(l.registrationNumber);
        results.push({
          plate: l.registrationNumber,
          model: `${l.make} ${l.model}`,
          owner: l.customerName,
        });
      }
    }
    return results.slice(0, 4);
  }, [normalizedQuery, branchLeads]);

  const activityStats = useMemo(() => {
    const captured = myLeads.length;
    const qualified = myLeads.filter((l) => l.status === 'Qualified').length;
    const confirmed = myLeads.filter((l) => l.status === 'Confirmed' || l.status === 'Converted').length;
    const estPotential = myLeads.reduce((sum, l) => sum + l.potentialRevenue, 0);
    return { captured, qualified, confirmed, estPotential };
  }, [myLeads]);

  const handleScanMockPlate = () => {
    const pick = SA_SAMPLE_VEHICLES[scanIndex % SA_SAMPLE_VEHICLES.length];
    setScanIndex((prev) => prev + 1);
    setPlateQuery(pick.registrationNumber);
    if (!odometer) setOdometer(String(24500 + ((scanIndex * 6400) % 35000)));
    setScanMessage(`OCR Plate Detected: ${pick.registrationNumber} (${pick.model})`);
  };

  const handleCheckStatus = (overridePlate?: string) => {
    const target = (overridePlate ?? normalizedQuery).trim().toUpperCase();
    if (target.length < 6) return;
    setScanMessage(null);
    router.push({
      pathname: '/sa/vehicle-details',
      params: {
        plate: target,
        odometer: odometer.trim(),
      },
    });
  };

  if (!mobileEnabled || !screenEnabled.dashboard) {
    return (
      <View style={styles.root}>
        <ScreenHeader
          title="SA Recommendation"
          subtitle="Mobile check-in restricted"
        />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              Mobile Dashboard is disabled for {liveRole?.name ?? 'Service Advisor'} in SuperAdmin Roles & Access.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="SA Recommendation"
        subtitle={`${branchShortName} · Reporting to ${liveUser?.reportingToName ?? 'Unassigned TL'}`}
        rightAction={<StatusPill label={liveUser?.empId ?? 'SA'} tone="indigo" />}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Vehicle Check-In Search Card (mirrors sa-mobile VehicleSearchSection) */}
        <CardSurface style={{ gap: 12 }}>
          <View style={styles.cardTitleRow}>
            <View>
              <Text style={styles.cardTitle}>Vehicle Check-In & RC Lookup</Text>
              <Text style={styles.cardSub}>Mandatory Branch: {branchShortName} · All Modules Enabled</Text>
            </View>
            <Pressable onPress={handleScanMockPlate} style={styles.scanBtn}>
              <Ionicons name="camera-outline" size={16} color={FEColors.primary} />
              <Text style={styles.scanBtnText}>Scan RC</Text>
            </Pressable>
          </View>

          {scanMessage ? (
            <View style={styles.toastBanner}>
              <Ionicons name="checkmark-circle" size={15} color={FEColors.successText} />
              <Text style={styles.toastText}>{scanMessage}</Text>
            </View>
          ) : null}

          <View style={styles.inputBox}>
            <Ionicons name="car-sport-outline" size={18} color={FEColors.primary} />
            <TextInput
              value={plateQuery}
              onChangeText={(txt) => {
                setPlateQuery(txt.toUpperCase());
                setScanMessage(null);
              }}
              autoCapitalize="characters"
              placeholder="Enter Reg. Number (e.g. KA01MN4821)"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
            {plateQuery ? (
              <Pressable onPress={() => setPlateQuery('')} hitSlop={8}>
                <Ionicons name="close-circle" size={17} color={FEColors.textSubtle} />
              </Pressable>
            ) : null}
          </View>

          {suggestions.length > 0 ? (
            <View style={styles.suggestionList}>
              {suggestions.map((s) => (
                <Pressable
                  key={s.plate}
                  onPress={() => {
                    setPlateQuery(s.plate);
                  }}
                  style={styles.suggestionRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.suggPlate}>{s.plate}</Text>
                    <Text style={styles.suggMeta}>
                      {s.model} · {s.owner}
                    </Text>
                  </View>
                  <Ionicons name="arrow-up-outline" size={15} color={FEColors.primary} />
                </Pressable>
              ))}
            </View>
          ) : null}

          <View style={styles.inputBox}>
            <Ionicons name="speedometer-outline" size={18} color={FEColors.primary} />
            <TextInput
              value={odometer}
              onChangeText={(txt) => setOdometer(txt.replace(/[^0-9]/g, ''))}
              keyboardType="numeric"
              placeholder="Odometer reading (km)"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>

          <View style={{ gap: 6 }}>
            <Text style={styles.quickLabel}>QUICK SAMPLE PLATES</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
              {SA_SAMPLE_VEHICLES.map((v) => (
                <FilterChip
                  key={v.registrationNumber}
                  label={v.registrationNumber}
                  active={normalizedQuery === v.registrationNumber}
                  onPress={() => setPlateQuery(v.registrationNumber)}
                />
              ))}
            </ScrollView>
          </View>

          <ActionButton
            label="CHECK STATUS"
            icon="search-outline"
            disabled={!isCheckEnabled}
            onPress={() => handleCheckStatus()}
          />
        </CardSurface>

        {/* Today's Activity KPIs (mirrors sa-mobile CustomDrawer activity metrics) */}
        <View style={styles.kpiGrid}>
          <KpiTile
            label="My Captured Leads"
            value={activityStats.captured}
            hint={`${branchShortName} branch`}
            icon="layers-outline"
            tone="indigo"
          />
          <KpiTile
            label="Confirmed / Converted"
            value={activityStats.confirmed}
            hint={`${activityStats.qualified} open qualified`}
            icon="checkmark-done-outline"
            tone="success"
          />
        </View>

        {/* Recent Activity & My Created Leads */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionHeading}>My Recent Recommendations</Text>
          <Text style={styles.sectionCount}>{myLeads.length} total</Text>
        </View>

        {myLeads.length === 0 ? (
          <CardSurface>
            <Text style={styles.emptyText}>
              No vehicles checked in yet. Enter a registration number above to generate a live SA Recommendation.
            </Text>
          </CardSurface>
        ) : (
          myLeads.map((lead) => (
            <Pressable
              key={lead.id}
              onPress={() => handleCheckStatus(lead.registrationNumber)}
            >
              <CardSurface style={{ gap: 8 }}>
                <View style={styles.leadTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.leadPlate}>
                      {lead.registrationNumber} · {lead.model}
                    </Text>
                    <Text style={styles.leadSub}>
                      {lead.customerName} · {lead.createdAt}
                    </Text>
                  </View>
                  <StatusPill label={lead.status} tone={statusTone(lead.status)} />
                </View>
                <View style={styles.leadFooterRow}>
                  <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                    <StatusPill label={lead.submodule} tone="neutral" />
                    <Text style={styles.leadSub}>
                      PIC: {lead.assignedPic ?? 'Awaiting assignment'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={FEColors.textSubtle} />
                </View>
              </CardSurface>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: FEColors.background },
  content: { padding: FESpacing.lg, gap: 12, paddingBottom: 32 },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: FEColors.textPrimary },
  cardSub: { fontSize: 11, color: FEColors.textMuted, marginTop: 2 },
  scanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.primarySoftBorder,
    backgroundColor: FEColors.primarySoftBg,
  },
  scanBtnText: { fontSize: 12, fontWeight: '700', color: FEColors.primary },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: FEColors.successBg,
    borderWidth: 1,
    borderColor: FEColors.successBorder,
    borderRadius: FERadius.md,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  toastText: { fontSize: 12, fontWeight: '600', color: FEColors.successText },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: FEColors.background,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  textInput: { flex: 1, fontSize: 14, color: FEColors.textPrimary },
  suggestionList: {
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  suggPlate: { fontSize: 13, fontWeight: '700', color: FEColors.textPrimary },
  suggMeta: { fontSize: 11, color: FEColors.textMuted },
  quickLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: FEColors.textMuted,
    letterSpacing: 0.4,
  },
  kpiGrid: { flexDirection: 'row', gap: 10 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionHeading: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  sectionCount: { fontSize: 12, color: FEColors.textMuted },
  emptyText: { fontSize: 12, color: FEColors.textMuted, lineHeight: 18 },
  leadTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  leadPlate: { fontSize: 14, fontWeight: '700', color: FEColors.textPrimary },
  leadSub: { fontSize: 11, color: FEColors.textMuted },
  leadFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: FEColors.muted,
    paddingTop: 8,
  },
});
