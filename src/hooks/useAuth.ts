/**
 * Multi-role in-memory Auth hook for mobile_mockup
 */

import { onAuthStateChanged, signIn, signOut, signUp } from '@/services/auth.api';
import * as tokenService from '@/services/token.service';
import type { MobileRoleKey } from '@/types/user';
import { useAuthStore } from '@app/store';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

export function useAuthListener() {
  const { setUser, setToken, setLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged((mockUser) => {
      if (mockUser) {
        setUser(mockUser);
        setToken(`mock-token-${mockUser.userId}`, Date.now() + 60 * 60 * 1000);
      } else {
        setUser(null);
        setToken(null, null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setToken, setLoading]);
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading, setUser, setToken, clearUser, clearToken, switchRole: switchStoreRole } =
    useAuthStore();

  const login = async (email: string, password: string) => {
    const res = await signIn(email, password);
    setUser(res.user);
    setToken(`mock-token-${res.user.userId}`, Date.now() + 60 * 60 * 1000);
    await queryClient.invalidateQueries();
  };

  const loginWithRole = async (role: MobileRoleKey) => {
    const next = switchStoreRole(role);
    await queryClient.invalidateQueries();
    return next;
  };

  const register = async (email: string, password: string, displayName: string) => {
    const res = await signUp(email, password, displayName);
    setUser(res.user);
    await queryClient.invalidateQueries();
  };

  const logout = async () => {
    clearToken();
    await tokenService.clearToken();
    await signOut();
    clearUser();
    queryClient.clear();
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    loginWithRole,
    switchRole: loginWithRole,
    register,
    logout,
  };
}
