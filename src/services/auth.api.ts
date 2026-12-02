/**
 * In-memory Mock Authentication API for mobile_mockup
 */

import {
  findAccountByRoleOrEmail,
  MOBILE_ROLE_ACCOUNTS,
  setActiveMobileAccount,
} from '@/data/mobileMockStore';
import type { User } from '@/types/user';

let currentMockUser: User | null = MOBILE_ROLE_ACCOUNTS[0];
const authListeners = new Set<(user: User | null) => void>();

const emitAuth = (u: User | null) => {
  currentMockUser = u;
  for (const cb of authListeners) cb(u);
};

export async function signUp(
  email: string,
  _password: string,
  displayName?: string,
): Promise<{ user: User }> {
  const created: User = {
    ...MOBILE_ROLE_ACCOUNTS[1],
    uid: `mock-${Date.now()}`,
    email: email.trim(),
    displayName: displayName?.trim() || 'Service Advisor',
  };
  setActiveMobileAccount(created);
  emitAuth(created);
  return { user: created };
}

export async function signIn(email: string, password: string): Promise<{ user: User }> {
  const normalized = email.trim().toLowerCase();
  if (normalized === 'sanjana@gmail.com' && password !== 'sanjana_singh@6') {
    throw new Error('Invalid password. Use sanjana_singh@6.');
  }
  const matched = findAccountByRoleOrEmail(normalized);
  const signedIn: User = {
    ...matched,
    email: email.trim() || matched.email,
  };
  setActiveMobileAccount(signedIn);
  emitAuth(signedIn);
  return { user: signedIn };
}

export async function signOut(): Promise<void> {
  emitAuth(null);
}

export async function resetPassword(_email: string): Promise<void> {
  return;
}

export function getCurrentUser(): User | null {
  return currentMockUser;
}

export function onAuthStateChanged(callback: (user: User | null) => void): () => void {
  authListeners.add(callback);
  callback(currentMockUser);
  return () => {
    authListeners.delete(callback);
  };
}

export async function updateUserProfile(updates: {
  displayName?: string;
  photoURL?: string;
}): Promise<void> {
  if (!currentMockUser) throw new Error('No user is currently signed in');
  const next = { ...currentMockUser, ...updates };
  setActiveMobileAccount(next);
  emitAuth(next);
}

export async function getCurrentUserToken(_forceRefresh = false): Promise<string | null> {
  return currentMockUser ? `mock-token-${currentMockUser.userId}` : null;
}

export async function refreshUserToken(): Promise<string | null> {
  return getCurrentUserToken(true);
}

export type MockConfirmationResult = {
  confirm: (otp: string) => Promise<{ user: User }>;
};

export async function sendPhoneOTP(phoneNumber: string): Promise<MockConfirmationResult> {
  return {
    confirm: async (_otp: string) => {
      const account = {
        ...MOBILE_ROLE_ACCOUNTS[1],
        phoneNumber,
      };
      setActiveMobileAccount(account);
      emitAuth(account);
      return { user: account };
    },
  };
}

export async function verifyPhoneOTP(
  confirmationResult: MockConfirmationResult,
  otp: string,
): Promise<{ user: User }> {
  return confirmationResult.confirm(otp);
}
