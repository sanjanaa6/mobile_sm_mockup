import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { LeaderboardResponse, Period } from '../types';

export async function getLeaderboard(period: Period): Promise<LeaderboardResponse> {
  return http.get<LeaderboardResponse>(API_ENDPOINTS.leaderboard.get, {
    params: { period },
  });
}
