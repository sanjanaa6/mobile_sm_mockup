import { useQuery } from '@tanstack/react-query';
import { getUserStats } from '../api/user-stats.api';

export function useUserStats() {
  return useQuery({
    queryKey: ['user-stats'],
    queryFn: getUserStats,
    staleTime: 2 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });
}
