import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { BranchStatsResponse } from '../branch-stats.types';
import { Period } from '../types';

export async function getBranchStats(period: Period): Promise<BranchStatsResponse> {
  return http.get<BranchStatsResponse>(API_ENDPOINTS.branchStats.get, {
    params: { period },
  });
}
