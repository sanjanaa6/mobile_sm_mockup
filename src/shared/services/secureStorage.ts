/**
 * In-memory secure storage wrapper for mobile mockup (no browser localStorage).
 */

const memoryStore = new Map<string, string>();

const KEYS = {
  AUTH_TOKEN: 'firebase_auth_token',
  TOKEN_EXPIRY: 'firebase_token_expiry',
} as const;

export async function saveAuthToken(token: string): Promise<void> {
  memoryStore.set(KEYS.AUTH_TOKEN, token);
}

export async function getAuthToken(): Promise<string | null> {
  return memoryStore.get(KEYS.AUTH_TOKEN) ?? null;
}

export async function deleteAuthToken(): Promise<void> {
  memoryStore.delete(KEYS.AUTH_TOKEN);
}

export async function saveTokenExpiry(expiry: number): Promise<void> {
  memoryStore.set(KEYS.TOKEN_EXPIRY, String(expiry));
}

export async function getTokenExpiry(): Promise<number | null> {
  const val = memoryStore.get(KEYS.TOKEN_EXPIRY);
  return val ? Number(val) : null;
}

export async function deleteTokenExpiry(): Promise<void> {
  memoryStore.delete(KEYS.TOKEN_EXPIRY);
}

export async function clearAllSecureData(): Promise<void> {
  memoryStore.clear();
}
