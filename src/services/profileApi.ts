/**
 * Profile API Service
 */

import { ProfileResponse } from '@/types/profile';
import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';

/** Fetch the authenticated user's profile. */
export async function getProfile(): Promise<ProfileResponse> {
  return http.get<ProfileResponse>(API_ENDPOINTS.profile.get);
}
