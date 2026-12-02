import { Tabs } from 'expo-router';
import React from 'react';

import { IconSymbol, type IconSymbolName } from '@/components/Icon';
import { Colors } from '@/theme/colors';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuth } from '@/hooks/useAuth';
import type { MobileRoleKey } from '@/types/user';

function getRoleTabConfig(role: MobileRoleKey | undefined): {
  showDashboard: boolean;
  dashboardTitle: string;
  workspaceTitle: string;
  workspaceIcon: IconSymbolName;
} {
  switch (role) {
    case 'SuperAdmin':
      return {
        showDashboard: true,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'Incentives',
        workspaceIcon: 'indianrupeesign',
      };
    case 'Primary PIC':
      return {
        showDashboard: true,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'PIC Queue',
        workspaceIcon: 'briefcase.fill',
      };
    case 'Secondary PIC':
      return {
        showDashboard: true,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'My Queue',
        workspaceIcon: 'briefcase.fill',
      };
    case 'Branch PIC':
      return {
        showDashboard: true,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'Branch Queue',
        workspaceIcon: 'briefcase.fill',
      };
    case 'Module Manager':
      return {
        showDashboard: true,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'Module Leads',
        workspaceIcon: 'briefcase.fill',
      };
    case 'Accounts Executive':
      return {
        showDashboard: true,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'Settlements',
        workspaceIcon: 'indianrupeesign',
      };
    case 'Team Lead':
      return {
        showDashboard: false,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'SA Team',
        workspaceIcon: 'person.2.fill',
      };
    case 'Service Advisor':
    default:
      return {
        showDashboard: true,
        dashboardTitle: 'Dashboard',
        workspaceTitle: 'Earnings',
        workspaceIcon: 'indianrupeesign',
      };
  }
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SuperAdmin';
  const isServiceAdvisor = user?.role === 'Service Advisor';
  const cfg = getRoleTabConfig(user?.role);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: cfg.dashboardTitle,
          href: cfg.showDashboard ? undefined : null,
          headerShown: false,
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="sa-my-leads"
        options={{
          title: 'My Leads',
          href: isServiceAdvisor ? undefined : null,
          headerShown: false,
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="list.bullet" color={color} />,
        }}
      />
      <Tabs.Screen
        name="sa-leads"
        options={{
          title: 'Leads',
          href: isSuperAdmin ? undefined : null,
          headerShown: false,
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="list.bullet" color={color} />,
        }}
      />
      <Tabs.Screen
        name="role-workspace"
        options={{
          title: cfg.workspaceTitle,
          headerShown: false,
          tabBarIcon: ({ color }) => (
            <IconSymbol size={26} name={cfg.workspaceIcon} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="sa-admin"
        options={{
          title: 'Admin',
          href: isSuperAdmin ? undefined : null,
          headerShown: false,
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="gearshape.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: 'Leaderboard',
          href: isSuperAdmin ? null : undefined,
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="trophy" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <IconSymbol size={26} name="person.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}
