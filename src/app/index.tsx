import { useAuth } from '@/store/authStore';
import { Redirect } from 'expo-router';
import React from 'react';

export default function Index() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }
  const isAdminShell =
    user?.policyKind === 'superadmin' || user?.policyKind === 'branch_admin';
  return <Redirect href={isAdminShell ? '/(superadmin)/dashboard' : '/home'} />;
}
