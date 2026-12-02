/**
 * Vehicle Leads API
 */

import { Lead, VehicleDetailsResponse } from '@/types/vehicle';
import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { isAxiosError } from 'axios';

/** Get recommended leads (Hot / Target status) for the dashboard. */
export async function getRecommendedLeads(): Promise<Lead[]> {
  const response = await http.get<{ data?: Lead[] }>(API_ENDPOINTS.leads.recommended);
  return response.data ?? [];
}

/**
 * Auto-create a manual lead when a vehicle is not yet in the system.
 * Called by VehicleDetailsScreen when the API returns no leads.
 */
export async function createManualVehicleLead(
  registrationNumber: string,
): Promise<VehicleDetailsResponse> {
  try {
    return await http.post<VehicleDetailsResponse>(
      API_ENDPOINTS.leads.createManual(registrationNumber),
    );
  } catch (error: unknown) {
    if (isAxiosError(error) && error.response?.status === 500) {
      throw new Error('500 failed to generate vehicle lead');
    }
    throw error;
  }
}

/** Update a single lead's status field. */
export async function updateLeadStatus(
  leadId: number,
  leadStatus: string,
): Promise<{ success: boolean; data: Lead; message?: string }> {
  return http.put(API_ENDPOINTS.leads.byId(leadId), { lead_status: leadStatus });
}
