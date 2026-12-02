/**
 * In-memory Vehicle Store (no localStorage / AsyncStorage persistence)
 */

import { VehicleInfo } from '@/types/vehicle';
import { create } from 'zustand';

interface VehicleState {
  searchQuery: string;
  searchResults: VehicleInfo[];
  cachedVehicles: Record<string, VehicleInfo>;

  setSearchQuery: (query: string) => void;
  setSearchResults: (results: VehicleInfo[]) => void;
  cacheVehicle: (registrationNumber: string, vehicle: VehicleInfo) => void;
  getCachedVehicle: (registrationNumber: string) => VehicleInfo | undefined;
  clearCache: () => void;
}

export const useVehicleStore = create<VehicleState>()((set, get) => ({
  searchQuery: '',
  searchResults: [],
  cachedVehicles: {},

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSearchResults: (results) => set({ searchResults: results }),
  cacheVehicle: (registrationNumber, vehicle) =>
    set((state) => ({
      cachedVehicles: {
        ...state.cachedVehicles,
        [registrationNumber]: vehicle,
      },
    })),
  getCachedVehicle: (registrationNumber) => get().cachedVehicles[registrationNumber],
  clearCache: () => set({ cachedVehicles: {} }),
}));
