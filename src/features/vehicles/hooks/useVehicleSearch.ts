/**
 * Vehicle Search Hook
 * React Query hook for searching vehicles
 */

import { useQuery } from '@tanstack/react-query';
import { searchVehicles } from '../api';

/**
 * Hook for searching vehicles with React Query
 * Automatically handles caching, loading states, and errors
 * @param query - Search query string
 * @param enabled - Whether the query should run (default: query length >= 2)
 */
export function useVehicleSearch(query: string, enabled?: boolean) {
  return useQuery({
    queryKey: ['vehicles', 'search', query],
    queryFn: async () => {
      const response = await searchVehicles(query);
      return response;
    },
    enabled: enabled !== undefined ? enabled : query.length >= 2,
    staleTime: 30 * 1000, // Consider data fresh for 30 seconds
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });
}
