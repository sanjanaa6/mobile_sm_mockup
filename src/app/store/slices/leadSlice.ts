/**
 * In-memory Lead Store (no localStorage / AsyncStorage persistence)
 */

import { Lead } from '@/types/vehicle';
import { create } from 'zustand';

interface DentImage {
  uri: string;
  fileName: string;
  type: string;
}

interface LeadFormCache {
  registrationNumber: string;
  moduleId?: number;
  submoduleId?: number;
  customerName?: string;
  customerMobile?: string;
  remarks?: string;
  dentImages: DentImage[];
  timestamp: number;
}

interface LeadState {
  currentLead: Lead | null;
  formCache: LeadFormCache | null;
  stagedDentImages: DentImage[];

  setCurrentLead: (lead: Lead | null) => void;
  cacheForm: (cache: LeadFormCache) => void;
  getCachedForm: (registrationNumber: string) => LeadFormCache | null;
  clearFormCache: () => void;
  addDentImage: (image: DentImage) => void;
  removeDentImage: (uri: string) => void;
  clearDentImages: () => void;
  setStagedDentImages: (images: DentImage[]) => void;
}

export const useLeadStore = create<LeadState>()((set, get) => ({
  currentLead: null,
  formCache: null,
  stagedDentImages: [],

  setCurrentLead: (lead) => set({ currentLead: lead }),

  cacheForm: (cache) =>
    set({
      formCache: {
        ...cache,
        timestamp: Date.now(),
      },
    }),

  getCachedForm: (registrationNumber) => {
    const cache = get().formCache;
    if (!cache || cache.registrationNumber !== registrationNumber) {
      return null;
    }
    const oneHour = 60 * 60 * 1000;
    if (Date.now() - cache.timestamp > oneHour) {
      set({ formCache: null });
      return null;
    }
    return cache;
  },

  clearFormCache: () => set({ formCache: null }),

  addDentImage: (image) =>
    set((state) => ({
      stagedDentImages: [...state.stagedDentImages, image],
    })),

  removeDentImage: (uri) =>
    set((state) => ({
      stagedDentImages: state.stagedDentImages.filter((img) => img.uri !== uri),
    })),

  clearDentImages: () => set({ stagedDentImages: [] }),

  setStagedDentImages: (images) => set({ stagedDentImages: images }),
}));
