/**
 * Recommended Leads Hook
 * React Query hook for fetching recommended leads
 */

import { useQuery } from '@tanstack/react-query';
import { getRecommendedLeads } from '../api';

/**
 * Hook for fetching recommended leads
 * Used on dashboard to show high-priority leads
 */
export function useRecommendedLeads() {
  return useQuery({
    queryKey: ['leads', 'recommended'],
    queryFn: getRecommendedLeads,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    refetchOnWindowFocus: true, // Refetch when user returns to app
  });
}
