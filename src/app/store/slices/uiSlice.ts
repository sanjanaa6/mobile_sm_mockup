/**
 * In-memory UI Store (no localStorage / AsyncStorage persistence)
 */

import { create } from 'zustand';

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

interface UIState {
  theme: 'light' | 'dark' | 'system';
  isDrawerOpen: boolean;
  activeModal: string | null;
  modalData: unknown;
  toasts: ToastMessage[];
  isGlobalLoading: boolean;
  globalLoadingMessage?: string;

  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleTheme: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  openModal: (modalId: string, data?: unknown) => void;
  closeModal: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  clearToasts: () => void;
  showGlobalLoading: (message?: string) => void;
  hideGlobalLoading: () => void;
}

export const useUIStore = create<UIState>()((set) => ({
  theme: 'light',
  isDrawerOpen: false,
  activeModal: null,
  modalData: null,
  toasts: [],
  isGlobalLoading: false,
  globalLoadingMessage: undefined,

  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'light' ? 'dark' : 'light',
    })),
  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
  toggleDrawer: () => set((state) => ({ isDrawerOpen: !state.isDrawerOpen })),
  openModal: (modalId, data) => set({ activeModal: modalId, modalData: data }),
  closeModal: () => set({ activeModal: null, modalData: null }),
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: `toast-${Date.now()}-${Math.random()}` }],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
  showGlobalLoading: (message) =>
    set({ isGlobalLoading: true, globalLoadingMessage: message }),
  hideGlobalLoading: () =>
    set({ isGlobalLoading: false, globalLoadingMessage: undefined }),
}));
