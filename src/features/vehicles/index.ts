/**
 * Vehicles Feature Module
 * Centralized exports for all vehicle-related functionality
 */

// API functions
export * from './api';

// React Query hooks
export * from './hooks';

// Types (re-export from shared types)
export type {
  VehicleDetails,
  VehicleDetailsResponse,
  VehicleSearchResponse,
  VehicleSuggestion,
  Lead,
} from '@/types/vehicle';
