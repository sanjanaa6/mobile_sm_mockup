/**
 * In-memory Auth Session Store for ServiceMetrik Mobile Mockup (zero localStorage).
 */
import { useSyncExternalStore } from 'react';
import { type DemoAccount } from '@/data/demoAccounts';
import { getEffectiveAccountByEmail } from '@/data/superAdminStore';

export interface AuthSnapshot {
  user: DemoAccount | null;
  isAuthenticated: boolean;
}

let state: AuthSnapshot = {
  user: null,
  isAuthenticated: false,
};

const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) {
    listener();
  }
};

export function subscribeAuth(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAuthSnapshot(): AuthSnapshot {
  return state;
}

export function useAuth(): AuthSnapshot {
  return useSyncExternalStore(subscribeAuth, getAuthSnapshot, getAuthSnapshot);
}

export async function loginWithEmail(email: string, password: string): Promise<DemoAccount> {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedPassword = password.trim();

  await new Promise((resolve) => setTimeout(resolve, 260));

  const account = getEffectiveAccountByEmail(normalizedEmail);
  if (!account) {
    throw new Error('Account not found or removed by SuperAdmin.');
  }
  if (account.password !== normalizedPassword) {
    throw new Error('Invalid password. Check the demo password and try again.');
  }

  state = {
    user: account,
    isAuthenticated: true,
  };
  notify();
  return account;
}

export function logoutUser() {
  state = {
    user: null,
    isAuthenticated: false,
  };
  notify();
}
