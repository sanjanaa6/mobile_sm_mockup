import { useQuery } from '@tanstack/react-query';
import { getLeaderboard } from '../api';
import { Period } from '../types';

export function useLeaderboard(period: Period) {
  return useQuery({
    queryKey: ['leaderboard', period],
    queryFn: () => getLeaderboard(period),
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
