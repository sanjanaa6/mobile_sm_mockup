/**
 * Vehicle Details Hook
 * React Query hook for fetching vehicle details
 */

import { useQuery } from '@tanstack/react-query';
import { getVehicleDetailsByRegistration } from '../api';

/**
 * Hook for fetching comprehensive vehicle details with leads
 * @param registrationNumber - Vehicle registration number
 * @param enabled - Whether the query should run (default: true if registrationNumber provided)
 */
export function useVehicleDetails(registrationNumber: string, enabled?: boolean) {
  return useQuery({
    queryKey: ['vehicles', 'details', registrationNumber],
    queryFn: () => getVehicleDetailsByRegistration(registrationNumber),
    enabled: enabled !== undefined ? enabled : !!registrationNumber,
    staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    retry: 1, // Retry once on failure
  });
}
