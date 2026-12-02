/**
 * In-memory Authentication Store (no browser localStorage / AsyncStorage persistence)
 */

import { MOBILE_ROLE_ACCOUNTS, setActiveMobileAccount, setActiveMobileRole } from '@/data/mobileMockStore';
import type { MobileRoleKey, User } from '@/types/user';
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  token: string | null;
  tokenExpiry: number | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  setUser: (user: User | null) => void;
  setToken: (token: string | null, expiry: number | null) => void;
  setAuth: (user: User, token: string, expiry: number) => void;
  setLoading: (isLoading: boolean) => void;
  switchRole: (role: MobileRoleKey) => User;
  logout: () => void;
  clearUser: () => void;
  clearToken: () => void;
}

const DEFAULT_USER: User = MOBILE_ROLE_ACCOUNTS[0];

export const useAuthStore = create<AuthState>()((set) => ({
  user: DEFAULT_USER,
  token: 'mock-jwt-token',
  tokenExpiry: Date.now() + 60 * 60 * 1000,
  isAuthenticated: true,
  isLoading: false,

  setUser: (user) => {
    if (user) setActiveMobileAccount(user);
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
    });
  },

  setToken: (token, expiry) =>
    set({
      token,
      tokenExpiry: expiry,
    }),

  setAuth: (user, token, expiry) => {
    setActiveMobileAccount(user);
    set({
      user,
      token,
      tokenExpiry: expiry,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  setLoading: (isLoading) => set({ isLoading }),

  switchRole: (role) => {
    const nextUser = setActiveMobileRole(role);
    set({
      user: nextUser,
      token: `mock-jwt-${role.toLowerCase().replace(/\s+/g, '-')}`,
      tokenExpiry: Date.now() + 60 * 60 * 1000,
      isAuthenticated: true,
      isLoading: false,
    });
    return nextUser;
  },

  logout: () =>
    set({
      user: null,
      token: null,
      tokenExpiry: null,
      isAuthenticated: false,
      isLoading: false,
    }),

  clearUser: () =>
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    }),

  clearToken: () =>
    set({
      token: null,
      tokenExpiry: null,
    }),
}));
