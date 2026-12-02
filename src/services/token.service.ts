/**
 * Token management service
 * Handles Firebase ID token storage, retrieval, and expiry checking
 * Now uses secure storage for enhanced security
 */

import * as secureStorage from '@/shared/services/secureStorage';

interface TokenData {
  token: string;
  expiry: number; // Unix timestamp in milliseconds
}

/**
 * Save token and expiry to secure storage
 */
export async function saveToken(token: string, expiry: number): Promise<void> {
  try {
    await secureStorage.saveAuthToken(token);
    await secureStorage.saveTokenExpiry(expiry);
  } catch (error) {
    console.error('Failed to save token:', error);
    throw error;
  }
}

/**
 * Load token from secure storage
 * Returns null if token doesn't exist or is expired
 */
export async function loadToken(): Promise<TokenData | null> {
  try {
    const token = await secureStorage.getAuthToken();
    const expiry = await secureStorage.getTokenExpiry();
    
    if (!token || !expiry) return null;

    // Check if token is expired
    if (isTokenExpired(expiry)) {
      await clearToken();
      return null;
    }

    return { token, expiry };
  } catch (error) {
    console.error('Failed to load token:', error);
    return null;
  }
}

/**
 * Clear token from secure storage
 */
export async function clearToken(): Promise<void> {
  try {
    await secureStorage.deleteAuthToken();
    await secureStorage.deleteTokenExpiry();
  } catch (error) {
    console.error('Failed to clear token:', error);
  }
}

/**
 * Check if token is expired
 */
export function isTokenExpired(expiry: number): boolean {
  return Date.now() >= expiry;
}

/**
 * Check if token should be refreshed (within 10 minutes of expiry)
 * This implements the 50-minute refresh strategy for 1-hour tokens
 */
export function shouldRefreshToken(expiry: number): boolean {
  const TEN_MINUTES = 10 * 60 * 1000; // 10 minutes in milliseconds
  return Date.now() >= (expiry - TEN_MINUTES);
}

/**
 * Decode JWT token to extract expiry time
 * Returns expiry timestamp in milliseconds
 */
export function decodeTokenExpiry(token: string): number {
  try {
    // JWT format: header.payload.signature
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid token format');
    }

    // Decode payload (base64url)
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    
    // Firebase tokens have 'exp' field (seconds since epoch)
    if (!payload.exp) {
      throw new Error('Token has no expiry');
    }

    // Convert to milliseconds
    return payload.exp * 1000;
  } catch (error) {
    console.error('Failed to decode token expiry:', error);
    // Default to 1 hour from now as fallback
    return Date.now() + (60 * 60 * 1000);
  }
}
