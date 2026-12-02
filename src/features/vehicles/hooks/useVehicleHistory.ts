/**
 * Vehicle History Hook
 * React Query hook for fetching vehicle history
 */

import { useQuery } from '@tanstack/react-query';
import { getVehicleHistory } from '../api';

/**
 * Hook for fetching vehicle history/previous visits
 * @param registrationNumber - Vehicle registration number
 * @param enabled - Whether the query should run
 */
export function useVehicleHistory(registrationNumber: string, enabled: boolean = false) {
  return useQuery({
    queryKey: ['vehicles', 'history', registrationNumber],
    queryFn: () => getVehicleHistory(registrationNumber),
    enabled: enabled && !!registrationNumber,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
}
