/**
 * DashboardScreen Component
 * Refactored with modular components and hooks
 */

import { CustomDrawer } from '@/components/CustomDrawer';
import { useFloatingToast } from '@/components/FloatingToast/FloatingToast';
import { useMobileMockStore } from '@/data/mobileMockStore';
import { isValidPlateFormat } from '@/features/vehicles/api';
import { RecentActivityList, VehicleSearchSection } from '@/features/vehicles/components';
import { usePlateScanner, useRecentSearches } from '@/features/vehicles/hooks';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { VehicleSuggestion } from '@/types/vehicle';
import { DashboardHeader } from '@/widgets/dashboard';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useRef, useState } from 'react';
import { Alert, Keyboard, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTabletContentStyle } from '@/hooks/useResponsive';
import { AccountsExecutiveScreen } from '@/screens/AccountsExecutive/AccountsExecutiveScreen';
import { PicDashboardScreen } from '@/screens/PIC/PicDashboardScreen';
import { SuperAdminDashboardScreen } from '@/screens/SuperAdmin/SuperAdminDashboardScreen';

export function DashboardScreen() {
  const { user } = useAuth();
  if (user?.role === 'SuperAdmin') {
    return <SuperAdminDashboardScreen />;
  }
  if (user?.role === 'Accounts Executive') {
    return <AccountsExecutiveScreen initialTab="dashboard" />;
  }
  if (
    user?.role === 'Primary PIC' ||
    user?.role === 'Secondary PIC' ||
    user?.role === 'Branch PIC' ||
    user?.role === 'Module Manager'
  ) {
    return <PicDashboardScreen />;
  }
  return <DefaultDashboardScreen />;
}

function DefaultDashboardScreen() {
  const tabletContentStyle = useTabletContentStyle();
  const { colors } = useAppTheme();
  const router = useRouter();
  const { user } = useAuth();
  const snap = useMobileMockStore();
  const { showToast, ToastComponent } = useFloatingToast();
  const { recentSearches, saveRecentSearch } = useRecentSearches();
  const { isCameraLoading, scanPlate } = usePlateScanner();

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleSuggestion | null>(null);
  const [odometerReading, setOdometerReading] = useState('');

  // UI state
  const [isChecking, setIsChecking] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const handleSelectSuggestion = useCallback((suggestion: VehicleSuggestion) => {
    setSelectedVehicle(suggestion);
    setSearchQuery(suggestion.registration_number);
  }, []);

  const handleSearchChange = useCallback(
    (text: string) => {
      setSearchQuery(text);
      if (selectedVehicle && selectedVehicle.registration_number !== text) {
        setSelectedVehicle(null);
      }
    },
    [selectedVehicle]
  );

  const isButtonEnabled = selectedVehicle !== null || isValidPlateFormat(searchQuery);

  // Opening Vehicle Details makes a paid RC Pro lookup, so a double tap must not
  // open it twice. Set synchronously on the first tap, cleared when the dashboard
  // is shown again.
  const navigatingRef = useRef(false);
  useFocusEffect(
    useCallback(() => {
      navigatingRef.current = false;
    }, []),
  );

  const openVehicleDetails = (plateNumber: string) => {
    router.push({
      pathname: '/vehicle-details',
      params: { registrationNumber: plateNumber },
    });
  };

  const handleCheckStatus = async () => {
    if (!isButtonEnabled || navigatingRef.current) return;
    navigatingRef.current = true;

    Keyboard.dismiss();
    setIsChecking(true);

    try {
      const plateNumber = selectedVehicle?.registration_number || searchQuery;

      // Save to recent searches
      await saveRecentSearch(plateNumber);

      // Clear search for next use
      setSearchQuery('');
      setSelectedVehicle(null);

      openVehicleDetails(plateNumber);
    } catch (error) {
      navigatingRef.current = false;
      console.error('Error navigating to vehicle details:', error);
      Alert.alert(
        'Error',
        'Failed to navigate to vehicle details. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsChecking(false);
    }
  };

  const handleRecentSearchPress = (plateNumber: string) => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;
    openVehicleDetails(plateNumber);
  };

  const handleCameraPress = async () => {
    try {
      const plate = await scanPlate();
      
      if (plate) {
        // Replace search query with detected plate
        setSearchQuery(plate);
        setSelectedVehicle(null);
        showToast(`Plate detected: ${plate}`, 'success');
      }
    } catch (error: any) {
      showToast(error.message || 'Camera error. Please try again.', 'error');
    }
  };

  const headerTitle =
    user?.role === 'SuperAdmin'
      ? 'SuperAdmin Overview'
      : user?.role === 'Primary PIC'
        ? 'Primary PIC · Vehicles'
        : 'SA Recommendation';

  const pendingApprovals = snap.payouts.filter(
    (p) => p.status === 'Waiting for approval' || p.status === 'On hold',
  ).length;
  const mySaStats =
    snap.saTeam.find((s) => s.userId === user?.userId) ?? snap.saTeam[0];

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      {ToastComponent}
      
      <DashboardHeader title={headerTitle} onMenuPress={() => setDrawerVisible(true)} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, tabletContentStyle]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.roleBanner, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.roleTitle, { color: colors.text.primary }]}>
              {user?.displayName} · {user?.roleTitle}
            </Text>
            <Text style={[styles.roleSub, { color: colors.text.secondary }]}>
              {user?.branchName}
              {user?.role === 'SuperAdmin' ? ` · ${pendingApprovals} payout approvals pending` : ''}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            style={[styles.switchPill, { backgroundColor: colors.brand.primary + '16' }]}
          >
            <Text style={[styles.switchPillText, { color: colors.brand.primary }]}>Switch Role</Text>
          </Pressable>
        </View>

        {user?.role === 'Service Advisor' && mySaStats && (
          <View style={styles.saStripWrap}>
            <View style={styles.saKpiRow}>
              <View style={[styles.saKpiCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.saKpiLabel, { color: colors.text.secondary }]}>CAPTURED</Text>
                <Text style={[styles.saKpiVal, { color: colors.text.primary }]}>{mySaStats.generatedLeads}</Text>
              </View>
              <View style={[styles.saKpiCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.saKpiLabel, { color: colors.text.secondary }]}>QUALIFIED</Text>
                <Text style={[styles.saKpiVal, { color: '#4F46E5' }]}>{mySaStats.qualifiedLeads}</Text>
              </View>
              <View style={[styles.saKpiCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.saKpiLabel, { color: colors.text.secondary }]}>CONVERTED</Text>
                <Text style={[styles.saKpiVal, { color: '#059669' }]}>{mySaStats.convertedLeads}</Text>
              </View>
              <View style={[styles.saKpiCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
                <Text style={[styles.saKpiLabel, { color: colors.text.secondary }]}>INCENTIVE</Text>
                <Text style={[styles.saKpiVal, { color: colors.brand.primary }]}>
                  ₹{mySaStats.incentiveAccrued.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
            <View style={styles.saQuickRow}>
              <Pressable
                onPress={() => router.push('/(tabs)/sa-my-leads' as any)}
                style={[styles.saQuickBtn, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <Text style={[styles.saQuickText, { color: colors.brand.primary }]}>My Captured Leads</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(tabs)/role-workspace' as any)}
                style={[styles.saQuickBtn, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <Text style={[styles.saQuickText, { color: '#059669' }]}>My Earnings</Text>
              </Pressable>
            </View>
          </View>
        )}

        <VehicleSearchSection
          searchQuery={searchQuery}
          odometerReading={odometerReading}
          isButtonEnabled={isButtonEnabled}
          isChecking={isChecking}
          isCameraLoading={isCameraLoading}
          onSearchChange={handleSearchChange}
          onOdometerChange={setOdometerReading}
          onSelectSuggestion={handleSelectSuggestion}
          onCheckStatus={handleCheckStatus}
          onCameraPress={handleCameraPress}
        />

        <RecentActivityList
          recentSearches={recentSearches}
          onSearchPress={handleRecentSearchPress}
        />
      </ScrollView>

      <CustomDrawer
        isVisible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  roleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },
  roleTitle: { fontSize: 13, fontWeight: '700' },
  roleSub: { fontSize: 11, marginTop: 2 },
  switchPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  switchPillText: { fontSize: 11, fontWeight: '700' },
  saStripWrap: { marginBottom: Spacing.md, gap: 8 },
  saKpiRow: { flexDirection: 'row', gap: 6 },
  saKpiCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  saKpiLabel: { fontSize: 9, fontWeight: '700', letterSpacing: 0.3 },
  saKpiVal: { fontSize: 13, fontWeight: '800', marginTop: 2 },
  saQuickRow: { flexDirection: 'row', gap: 8 },
  saQuickBtn: {
    flex: 1,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  saQuickText: { fontSize: 12, fontWeight: '700' },
});
