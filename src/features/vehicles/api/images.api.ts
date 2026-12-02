/**
 * Vehicle Images API
 * Handles dent image uploads.
 */

import { http } from '@shared/api/client';
import { API_ENDPOINTS } from '@shared/api/endpoints';
import { Platform } from 'react-native';

/**
 * Upload manual dent images for vehicle assessment.
 * Uses multipart/form-data — the Content-Type override lets axios set the boundary.
 */
export async function uploadManualDentImages(
  registrationNumber: string,
  notes: string,
  directions: string[],
  images: { uri: string }[],
): Promise<{ success: boolean; message: string }> {
  if (images.length === 0) throw new Error('At least one image is required');

  const formData = new FormData();
  formData.append('notes', notes || 'Manual dent assessment');
  formData.append('directions', JSON.stringify(directions));

  images.forEach((image, index) => {
    const uri =
      Platform.OS === 'android' ? image.uri : image.uri.replace('file://', '');
    formData.append('images', {
      uri,
      type: 'image/jpeg',
      name: `dent_image_${index + 1}.jpg`,
    } as unknown as Blob);
  });

  const response = await http.post<{ message?: string }>(
    API_ENDPOINTS.leads.uploadDent(registrationNumber),
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  return { success: true, message: response.message ?? 'Images uploaded successfully' };
}

/**
 * Append dent images to an existing dent lead.
 * Uses multipart/form-data — same format as the manual upload endpoint.
 */
export async function uploadDentImagesToLead(
  leadId: number,
  notes: string,
  directions: string[],
  images: { uri: string }[],
): Promise<{ success: boolean; message: string }> {
  if (images.length === 0) throw new Error('At least one image is required');

  const formData = new FormData();
  formData.append('notes', notes || 'Additional dent assessment images');
  formData.append('directions', JSON.stringify(directions));

  images.forEach((image, index) => {
    const uri =
      Platform.OS === 'android' ? image.uri : image.uri.replace('file://', '');
    formData.append('images', {
      uri,
      type: 'image/jpeg',
      name: `dent_image_${index + 1}.jpg`,
    } as unknown as Blob);
  });

  const response = await http.post<{ message?: string }>(
    API_ENDPOINTS.leads.dentImages(leadId),
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  return { success: true, message: response.message ?? 'Images added successfully' };
}
