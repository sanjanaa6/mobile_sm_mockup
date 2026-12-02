import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { UserStatsResponse } from '../user-stats.types';

export async function getUserStats(): Promise<UserStatsResponse> {
  return http.get<UserStatsResponse>(API_ENDPOINTS.userStats.get);
}
