/**
 * Vehicle Search API
 */

import { VehicleSearchResponse } from '@/types/vehicle';
import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';

/**
 * Search for vehicles by registration number.
 * Returns a shaped error object on failure (not a throw) because
 * SearchInput.tsx checks `response.success` rather than catching.
 */
export async function searchVehicles(
  query: string,
  cursor?: string,
  limit = 5,
): Promise<VehicleSearchResponse> {
  if (!query || query.length < 2) {
    return { success: true, data: [], meta: { hasMore: false } };
  }

  try {
    const params: Record<string, string | number> = { q: query, limit };
    if (cursor) params.cursor = cursor;

    return await http.get<VehicleSearchResponse>(API_ENDPOINTS.vehicles.search, { params });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Network error occurred';
    return { success: false, status: 'error', message, data: [] };
  }
}
