/**
 * Create Manual Vehicle Lead Hook
 * React Query mutation hook for creating manual vehicle leads
 */

import { VehicleDetailsResponse } from '@/types/vehicle';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createManualVehicleLead } from '../api';

/**
 * Hook for creating a manual vehicle lead
 * Invalidates related queries on success
 */
export function useCreateManualVehicleLead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (registrationNumber: string) => 
      createManualVehicleLead(registrationNumber),
    onSuccess: (data: VehicleDetailsResponse, registrationNumber: string) => {
      // Invalidate vehicle details query to refetch with new lead
      queryClient.invalidateQueries({ 
        queryKey: ['vehicles', 'details', registrationNumber] 
      });
      if (__DEV__) console.log('Manual vehicle lead created successfully');
    },
    onError: (error: Error) => {
      if (__DEV__) console.error('Failed to create manual vehicle lead:', error);
    },
  });
}
