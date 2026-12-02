import {
  addMockRecentSearch,
  clearMockRecentSearches,
  useMobileMockStore,
} from '@/data/mobileMockStore';
import { RecentSearch } from '@/types/vehicle';

interface UseRecentSearchesReturn {
  recentSearches: RecentSearch[];
  isLoading: boolean;
  saveRecentSearch: (plateNumber: string) => Promise<void>;
  clearRecentSearches: () => Promise<void>;
  refreshRecentSearches: () => Promise<void>;
}

export function useRecentSearches(): UseRecentSearchesReturn {
  const { recentSearches } = useMobileMockStore();

  const saveRecentSearch = async (plateNumber: string) => {
    addMockRecentSearch(plateNumber);
  };

  const clearRecentSearches = async () => {
    clearMockRecentSearches();
  };

  const refreshRecentSearches = async () => {
    return;
  };

  return {
    recentSearches,
    isLoading: false,
    saveRecentSearch,
    clearRecentSearches,
    refreshRecentSearches,
  };
}
