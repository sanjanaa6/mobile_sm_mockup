/**
 * Token refresh hook
 * Proactively refreshes Firebase ID token before expiry (50-minute strategy)
 */

import { refreshUserToken } from '@/services/auth.api';
import * as tokenService from '@/services/token.service';
import { useAuthStore } from '@app/store';
import { useEffect, useRef } from 'react';

/**
 * Hook to automatically refresh tokens before they expire
 * Checks every 60 seconds if token should be refreshed (within 10 minutes of expiry)
 */
export function useTokenRefresh() {
  const { isAuthenticated, tokenExpiry, setToken } = useAuthStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Only run if user is authenticated
    if (!isAuthenticated) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    // Check token refresh on mount
    checkAndRefreshToken();

    // Set up interval to check every 60 seconds
    intervalRef.current = setInterval(() => {
      checkAndRefreshToken();
    }, 60 * 1000); // 60 seconds

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isAuthenticated, tokenExpiry]);

  async function checkAndRefreshToken() {
    if (!tokenExpiry) return;

    // Check if token should be refreshed (within 10 minutes of expiry)
    if (tokenService.shouldRefreshToken(tokenExpiry)) {
      if (__DEV__) console.log('Token approaching expiry, refreshing...');
      
      try {
        const newToken = await refreshUserToken();
        
        if (newToken) {
          const expiry = tokenService.decodeTokenExpiry(newToken);
          setToken(newToken, expiry);
          await tokenService.saveToken(newToken, expiry);
          if (__DEV__) console.log('Token refreshed successfully');
        }
      } catch (error) {
        if (__DEV__) console.error('Failed to refresh token:', error);
        // Don't throw - let the 401 handler deal with it if the token is actually expired
      }
    }
  }
}
