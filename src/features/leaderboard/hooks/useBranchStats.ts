import { useQuery } from '@tanstack/react-query';
import { getBranchStats } from '../api/branch-stats.api';
import { Period } from '../types';

export function useBranchStats(period: Period) {
  return useQuery({
    queryKey: ['branch-stats', period],
    queryFn: () => getBranchStats(period),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
