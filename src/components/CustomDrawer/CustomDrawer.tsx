/**
 * CustomDrawer Component
 * Side drawer with business statistics and logout - Slides from left
 */

import { useUserStats } from '@/features/leaderboard';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Alert, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';


export interface CustomDrawerProps {
  isVisible: boolean;
  onClose: () => void;
}

function formatRevenue(amount: number): string {
  if (amount === 0) return '₹0';
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function CustomDrawer({ isVisible, onClose }: CustomDrawerProps) {
  const { colors } = useAppTheme();
  const { logout } = useAuth();
  const slideAnim = useRef(new Animated.Value(-320)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const { data: statsData, isLoading: statsLoading, refetch: refetchStats } = useUserStats();

  useEffect(() => {
    if (isVisible) {
      refetchStats();
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -320,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, slideAnim, fadeAnim]);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive', 
          onPress: () => {
            onClose();
            logout();
          }
        },
      ]
    );
  };

  if (!isVisible) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Backdrop */}
      <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]}>
        <Pressable style={styles.backdropPressable} onPress={onClose} />
      </Animated.View>

      {/* Drawer */}
      <Animated.View style={[styles.drawer, { transform: [{ translateX: slideAnim }], backgroundColor: colors.background.primary }]}>
        <ScrollView style={styles.drawerContent} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View style={[styles.drawerHeader, { backgroundColor: colors.background.card, borderBottomColor: colors.border.light }]}>
            <Ionicons name="car" size={40} color={colors.text.primary} />
            <Text style={[styles.drawerTitle, { color: colors.text.primary }]}>ServiceMetrik</Text>
            <Text style={[styles.drawerSubtitle, { color: colors.text.secondary }]}>Business Dashboard</Text>
          </View>

          {/* Business Statistics Section */}
          <View style={styles.statsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Today&apos;s Activity</Text>

            {statsLoading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={colors.brand?.primary ?? '#0a7ea4'} />
                <Text style={[styles.loadingText, { color: colors.text.tertiary }]}>Loading stats…</Text>
              </View>
            ) : (
              <>
                {/* Leads Captured */}
                <View style={[styles.statCard, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
                  <View style={[styles.iconContainer, { backgroundColor: '#DBEAFE' }]}>
                    <Ionicons name="clipboard" size={24} color="#3B82F6" />
                  </View>
                  <View style={styles.statContent}>
                    <Text style={[styles.statValue, { color: colors.text.primary }]}>
                      {statsData?.data.leads_captured ?? 0}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Leads Captured</Text>
                  </View>
                </View>

                {/* Leads Opened */}
                <View style={[styles.statCard, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
                  <View style={[styles.iconContainer, { backgroundColor: '#FEE2E2' }]}>
                    <Ionicons name="folder-open" size={24} color="#EF4444" />
                  </View>
                  <View style={styles.statContent}>
                    <Text style={[styles.statValue, { color: colors.text.primary }]}>
                      {statsData?.data.leads_opened ?? 0}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Leads Opened</Text>
                  </View>
                </View>

                {/* Leads Qualified */}
                <View style={[styles.statCard, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
                  <View style={[styles.iconContainer, { backgroundColor: '#FEF3C7' }]}>
                    <Ionicons name="star" size={24} color="#D97706" />
                  </View>
                  <View style={styles.statContent}>
                    <Text style={[styles.statValue, { color: colors.text.primary }]}>
                      {statsData?.data.leads_qualified ?? 0}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Leads Qualified</Text>
                  </View>
                </View>

                {/* Leads Confirmed */}
                <View style={[styles.statCard, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
                  <View style={[styles.iconContainer, { backgroundColor: '#D1FAE5' }]}>
                    <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                  </View>
                  <View style={styles.statContent}>
                    <Text style={[styles.statValue, { color: colors.text.primary }]}>
                      {statsData?.data.leads_confirmed ?? 0}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Leads Confirmed</Text>
                  </View>
                </View>

                {/* Lead Capture Incentive */}
                <View style={[styles.statCard, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
                  <View style={[styles.iconContainer, { backgroundColor: '#EDE9FE' }]}>
                    <Ionicons name="gift" size={24} color="#7C3AED" />
                  </View>
                  <View style={styles.statContent}>
                    <Text style={[styles.statValue, { color: colors.text.primary }]}>
                      {formatRevenue(statsData?.data.lead_capture_incentive ?? 0)}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Lead Capture Incentive</Text>
                  </View>
                </View>

                <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Revenue</Text>

                {/* Revenue Generated */}
                <View style={[styles.statCard, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
                  <View style={[styles.iconContainer, { backgroundColor: '#EDE9FE' }]}>
                    <Ionicons name="cash" size={24} color="#7C3AED" />
                  </View>
                  <View style={styles.statContent}>
                    <Text style={[styles.statValue, { color: colors.text.primary }]}>
                      {formatRevenue(statsData?.data.revenue_generated ?? 0)}
                    </Text>
                    <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Revenue Generated</Text>
                  </View>
                </View>
              </>
            )}
          </View>

          {/* Logout Section */}
          <View style={[styles.logoutSection, { borderTopColor: colors.border.default }]}>
            <Pressable style={[styles.logoutButton, { backgroundColor: colors.leadStatus.HOT.bg }]} onPress={handleLogout}>
              <Ionicons name="log-out" size={24} color={colors.semantic.error} />
              <Text style={[styles.logoutText, { color: colors.semantic.error }]}>Logout</Text>
            </Pressable>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  backdropPressable: {
    flex: 1,
  },
  drawer: {
    width: '80%',
    maxWidth: 320,
    height: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 10,
  },
  drawerContent: {
    flex: 1,
  },
  drawerHeader: {
    borderBottomWidth: 1,
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: Spacing.sm,
  },
  drawerSubtitle: {
    fontSize: 13,
    marginTop: Spacing.xs,
  },
  statsSection: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statContent: {
    marginLeft: Spacing.md,
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  loadingText: {
    fontSize: 13,
  },
  logoutSection: {
    borderTopWidth: 1,
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    justifyContent: 'center',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: Spacing.sm,
  },
});
