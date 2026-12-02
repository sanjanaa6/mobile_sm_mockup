/**
 * Upload Dent Images Hook
 * React Query mutation hook for uploading manual dent assessment images
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadManualDentImages } from '../api';

interface UploadDentImagesParams {
  registrationNumber: string;
  notes: string;
  directions: string[];
  images: any[];
}

/**
 * Hook for uploading manual dent images
 * Invalidates vehicle details on success
 */
export function useUploadDentImages() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ registrationNumber, notes, directions, images }: UploadDentImagesParams) =>
      uploadManualDentImages(registrationNumber, notes, directions, images),
    onSuccess: (_data, variables) => {
      // Invalidate vehicle details to refetch with new images
      queryClient.invalidateQueries({ 
        queryKey: ['vehicles', 'details', variables.registrationNumber] 
      });
      if (__DEV__) console.log('Dent images uploaded successfully');
    },
    onError: (error: Error) => {
      if (__DEV__) console.error('Failed to upload dent images:', error);
    },
  });
}
