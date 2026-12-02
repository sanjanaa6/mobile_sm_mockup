/**
 * Mock Firebase Auth shim for mobile_mockup (runs cleanly on Web & Mobile without native Firebase).
 */

import { getMobileMockSnapshot } from '@/data/mobileMockStore';
import type { User } from '@/types/user';

export function getFirebaseAuth() {
  return { currentUser: getMobileMockSnapshot().activeAccount };
}

export function getCurrentUser(): User | null {
  return getMobileMockSnapshot().activeAccount;
}

export async function getIdToken(_forceRefresh = false): Promise<string | null> {
  const user = getMobileMockSnapshot().activeAccount;
  return user ? `mock-token-${user.userId}` : null;
}
