/**
 * Lead API Service
 * Handles CRUD operations for leads
 */

import {
    LeadCheckResult,
    LeadCreateRequest,
    LeadCreateResponse,
    LeadUpdateRequest,
    LeadUpdateResponse,
} from '@/types/lead';
import { Module, Submodule } from '@/types/vehicle';
import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { Platform } from 'react-native';

/** Check if a lead exists for a specific vehicle and module/submodule. */
export async function checkLeadExists(
  vehicleId: number,
  module: Module,
  submodule: Submodule,
): Promise<LeadCheckResult> {
  const data = await http.get<LeadCheckResult>(API_ENDPOINTS.leads.check, {
    params: { vehicleId, module, submodule },
  });
  return data;
}

/** Create new lead(s). */
export async function createLead(payload: LeadCreateRequest): Promise<LeadCreateResponse> {
  return http.post<LeadCreateResponse>(API_ENDPOINTS.leads.all, payload);
}

/** Update existing lead. */
export async function updateLead(
  leadId: number,
  payload: LeadUpdateRequest,
): Promise<LeadUpdateResponse> {
  return http.put<LeadUpdateResponse>(API_ENDPOINTS.leads.byId(leadId), payload);
}

/** Delete a lead. */
export async function deleteLead(leadId: number): Promise<void> {
  await http.delete(API_ENDPOINTS.leads.byId(leadId));
}

/**
 * Upload dent images attached to an existing lead.
 * Uses multipart/form-data.
 */
export async function uploadDentImages(
  leadId: number,
  images: { uri: string; direction: string; hasDamage: boolean }[],
): Promise<{ imageUrl: string; direction: string }[]> {
  const formData = new FormData();

  images.forEach((image, index) => {
    const filename = image.uri.split('/').pop() || `image-${index}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    const uri = Platform.OS === 'android' ? image.uri : image.uri.replace('file://', '');

    formData.append(`images[${index}]`, { uri, name: filename, type } as unknown as Blob);
    formData.append(`directions[${index}]`, image.direction);
    formData.append(`hasDamage[${index}]`, String(image.hasDamage));
  });

  const data = await http.post<{ images?: { imageUrl: string; direction: string }[] }>(
    API_ENDPOINTS.leads.dentImages(leadId),
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.images ?? [];
}

/** Format a Date (or date string) to YYYY-MM-DD for API payloads. */
export function formatDateForAPI(date: Date | string | undefined): string | undefined {
  if (!date) return undefined;
  const d = typeof date === 'string' ? new Date(date) : date;
  if (isNaN(d.getTime())) return undefined;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parse an ISO date string from the API into a Date object. */
export function parseDateFromAPI(dateString: string | null | undefined): Date | undefined {
  if (!dateString) return undefined;
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? undefined : date;
}
