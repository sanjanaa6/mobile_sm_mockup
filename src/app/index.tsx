import { useAuth } from '@/store/authStore';
import { Redirect } from 'expo-router';
import React from 'react';

export default function Index() {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }
  return <Redirect href={user?.roleName === 'SuperAdmin' ? '/(superadmin)/dashboard' : '/home'} />;
}
