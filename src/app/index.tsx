import { useAuth } from '@/store/authStore';
import { Redirect } from 'expo-router';
import React from 'react';

export default function Index() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }
  const isAdminShell =
    user?.policyKind === 'superadmin' ||
    user?.policyKind === 'branch_admin' ||
    user?.policyKind === 'module_manager' ||
    user?.policyKind === 'pic' ||
    user?.systemRole === 'Team Lead';
  const target = isAdminShell
    ? '/(superadmin)/dashboard'
    : user?.systemRole === 'Finance'
      ? '/(superadmin)/payouts'
      : user?.policyKind === 'service_advisor'
        ? '/(sa)/dashboard'
        : '/home';
  return <Redirect href={target} />;
}
