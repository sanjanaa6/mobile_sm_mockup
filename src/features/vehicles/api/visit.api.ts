/**
 * Vehicle visit API — Check Status and Submit.
 *
 * lookupVehicle makes one fresh RC Pro call on the server and returns a preview;
 * nothing is created. submitVisit creates the leads from that stored lookup, so
 * the server never calls RC Pro a second time.
 */

import { VehicleLookupData, VisitSubmitResult } from '@/types/vehicle';
import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { Platform } from 'react-native';

// The client default (15s) is shorter than these calls can legitimately take, and a
// client timeout does not stop the server: the paid RC Pro call or the lead creation
// still completes. Wait long enough for the server's own worst case.
// Lookup: live RC Pro (10s timeout), then the cache (10s), plus DB work.
const LOOKUP_TIMEOUT_MS = 45_000;
// Submit: up to 16 photos over a mobile connection, plus lead creation.
const SUBMIT_TIMEOUT_MS = 120_000;

export async function lookupVehicle(registrationNumber: string): Promise<VehicleLookupData> {
  const response = await http.post<{ data: VehicleLookupData }>(API_ENDPOINTS.vehicles.lookup, {
    registration_number: registrationNumber,
  }, { timeout: LOOKUP_TIMEOUT_MS });
  return response.data;
}

export interface SubmitVisitParams {
  registrationNumber: string;
  lookupId: string;
  purposeOfVisit?: string;
  /** Lead types the SA converted before submitting; created as Confirmed. */
  convertSubmodules: string[];
  /** Damage images. Without any, no Dent lead is created. */
  images: { uri: string; direction: string }[];
}

export async function submitVisit(params: SubmitVisitParams): Promise<VisitSubmitResult> {
  const formData = new FormData();
  formData.append('registration_number', params.registrationNumber);
  formData.append('lookup_id', params.lookupId);
  if (params.purposeOfVisit) {
    formData.append('purpose_of_visit', params.purposeOfVisit);
  }
  formData.append('convert_submodules', JSON.stringify(params.convertSubmodules));
  formData.append('has_dent_images', params.images.length > 0 ? 'true' : 'false');
  formData.append('directions', JSON.stringify(params.images.map((image) => image.direction)));

  params.images.forEach((image, index) => {
    const uri = Platform.OS === 'android' ? image.uri : image.uri.replace('file://', '');
    formData.append('images', {
      uri,
      type: 'image/jpeg',
      name: `dent_image_${index + 1}.jpg`,
    } as unknown as Blob);
  });

  const response = await http.post<{ data: VisitSubmitResult }>(
    API_ENDPOINTS.leads.submit,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' }, timeout: SUBMIT_TIMEOUT_MS },
  );
  return response.data;
}
