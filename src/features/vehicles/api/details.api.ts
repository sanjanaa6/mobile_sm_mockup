/**
 * Vehicle Details API
 */

import { VehicleDetails, VehicleDetailsResponse } from '@/types/vehicle';
import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { isAxiosError } from 'axios';

/** Get basic vehicle details by plate number. Returns null on 404. */
export async function getVehicleDetails(plateNumber: string): Promise<VehicleDetails | null> {
  try {
    const response = await http.get<{ data: VehicleDetails }>(
      API_ENDPOINTS.vehicles.byPlate(plateNumber),
    );
    return response.data ?? null;
  } catch (error: unknown) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

/**
 * Get comprehensive vehicle details by registration number.
 * Includes vehicle info, leads, insurance, FC, emission, dent data.
 * Throws AxiosError on 404 so classifyError() can trigger manual mode.
 */
export async function getVehicleDetailsByRegistration(
  registrationNumber: string,
): Promise<VehicleDetailsResponse> {
  return await http.get<VehicleDetailsResponse>(
    API_ENDPOINTS.leads.byVehicle(registrationNumber),
  );
}

/** Get vehicle lead history by registration number. */
export async function getVehicleHistory(
  registrationNumber: string,
): Promise<VehicleDetailsResponse> {
  try {
    return await http.get<VehicleDetailsResponse>(
      API_ENDPOINTS.leads.history(registrationNumber),
    );
  } catch (error: unknown) {
    if (isAxiosError(error) && error.response?.status === 404) {
      throw new Error('Vehicle history not found');
    }
    throw error;
  }
}
