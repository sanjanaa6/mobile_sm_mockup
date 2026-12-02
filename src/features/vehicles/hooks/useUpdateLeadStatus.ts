/**
 * Update Lead Status Hook
 * React Query mutation hook for updating lead status
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateLeadStatus } from '../api';

interface UpdateLeadStatusParams {
  leadId: number;
  leadStatus: string;
}

/**
 * Hook for updating lead status (e.g., Close lead)
 * Invalidates related queries on success
 */
export function useUpdateLeadStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ leadId, leadStatus }: UpdateLeadStatusParams) =>
      updateLeadStatus(leadId, leadStatus),
    onSuccess: () => {
      // Invalidate all vehicle details queries to refresh lead statuses
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'details'] });
      queryClient.invalidateQueries({ queryKey: ['vehicles', 'history'] });
      if (__DEV__) console.log('Lead status updated successfully');
    },
    onError: (error: Error) => {
      if (__DEV__) console.error('Failed to update lead status:', error);
    },
  });
}
