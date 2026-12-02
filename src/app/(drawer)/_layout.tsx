/**
 * Drawer Layout
 * Side navigation drawer with business statistics and logout
 */

import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/styles';
import { Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { DrawerContentScrollView, DrawerItem } from '@react-navigation/drawer';
import { Drawer } from 'expo-router/drawer';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

function CustomDrawerContent(props: any) {
  const { logout } = useAuth();
  const { colors } = useAppTheme();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <DrawerContentScrollView {...props} style={styles.drawerContent}>
      {/* Header */}
      <View style={[styles.drawerHeader, { backgroundColor: colors.header.background }]}>
        <Ionicons name="car" size={48} color="#FFFFFF" />
        <Text style={[styles.drawerTitle, { color: colors.header.text }]}>ServiceMetrik</Text>
        <Text style={[styles.drawerSubtitle, { color: 'rgba(255, 255, 255, 0.7)' }]}>Business Dashboard</Text>
      </View>

      {/* Business Statistics Section */}
      <View style={styles.statsSection}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>Business Overview</Text>
        
        <View style={[styles.statCard, { backgroundColor: colors.background.tertiary }]}>
          <Ionicons name="calendar" size={24} color={colors.brand.primary} />
          <View style={styles.statContent}>
            <Text style={[styles.statValue, { color: colors.text.primary }]}>1,234</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Total Services</Text>
          </View>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.background.tertiary }]}>
          <Ionicons name="people" size={24} color={colors.brand.primary} />
          <View style={styles.statContent}>
            <Text style={[styles.statValue, { color: colors.text.primary }]}>856</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Active Customers</Text>
          </View>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.background.tertiary }]}>
          <Ionicons name="checkmark-circle" size={24} color={colors.semantic.success} />
          <View style={styles.statContent}>
            <Text style={[styles.statValue, { color: colors.text.primary }]}>98.5%</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Completion Rate</Text>
          </View>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.background.tertiary }]}>
          <Ionicons name="time" size={24} color={colors.semantic.warning} />
          <View style={styles.statContent}>
            <Text style={[styles.statValue, { color: colors.text.primary }]}>42</Text>
            <Text style={[styles.statLabel, { color: colors.text.secondary }]}>Pending Services</Text>
          </View>
        </View>
      </View>

      {/* Navigation Items */}
      <View style={styles.navSection}>
        <DrawerItem
          label="Dashboard"
          icon={({ size, color }) => (
            <Ionicons name="home" size={size} color={color} />
          )}
          onPress={() => props.navigation.navigate('(tabs)', { screen: 'dashboard' })}
          labelStyle={styles.drawerItemLabel}
          style={styles.drawerItem}
        />
      </View>

      {/* Logout Section */}
      <View style={[styles.logoutSection, { borderTopColor: colors.border.default }]}>
        <DrawerItem
          label="Logout"
          icon={({ size }) => (
            <Ionicons name="log-out" size={size} color={colors.semantic.error} />
          )}
          onPress={handleLogout}
          labelStyle={[styles.drawerItemLabel, { color: colors.semantic.error }]}
          style={styles.drawerItem}
        />
      </View>
    </DrawerContentScrollView>
  );
}

export default function DrawerLayout() {
  const { colors } = useAppTheme();
  return (
    <Drawer
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: colors.background.primary,
          width: 300,
        },
        drawerActiveTintColor: colors.brand.primary,
        drawerInactiveTintColor: colors.text.primary,
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          drawerLabel: 'Home',
          title: 'Home',
        }}
      />
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawerContent: {
    flex: 1,
  },
  drawerHeader: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    alignItems: 'center',
  },
  drawerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: Spacing.md,
  },
  drawerSubtitle: {
    fontSize: 14,
    marginTop: Spacing.xs,
  },
  statsSection: {
    padding: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.md,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  statContent: {
    marginLeft: Spacing.md,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  navSection: {
    marginTop: Spacing.md,
  },
  logoutSection: {
    marginTop: 'auto',
    borderTopWidth: 1,
    paddingTop: Spacing.md,
  },
  drawerItem: {
    marginVertical: 0,
  },
  drawerItemLabel: {
    fontSize: 15,
    fontWeight: '500',
  },
  logoutLabel: {},
});
