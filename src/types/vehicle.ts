/**
 * Vehicle type definitions - Updated for API response format
 */

export interface VehicleSuggestion {
  registration_number: string;
  model: string | null;
}

export interface VehicleSearchResponse {
  success: boolean;
  data: VehicleSuggestion[];
  meta?: {
    nextCursor?: string;
    hasMore?: boolean;
  };
  status?: string;
  message?: string;
}

export interface VehicleDetails {
  id: string;
  plateNumber: string;
  ownerName: string;
  vehicleModel: string;
  status: 'active' | 'inactive' | 'pending';
  registrationDate: string;
  insuranceExpiry: string;
  lastServiceDate: string;
  recommendedActions: string[];
}

export interface RecentSearch {
  plateNumber: string;
  searchedAt: string;
}

// Comprehensive types for vehicle details API
export interface VehicleInfo {
  id: number;
  registration_number: string;
  make: string | null;
  model: string;
  color: string | null;
  fuel_type: string | null;
  body_type: string | null;
  registered_date: string | null;
  vin_number: string | null;
  chassis_number: string | null;
  engine_number: string | null;
}

export interface Insurance {
  id: number;
  insurance_provider: string | null;
  first_party_expiry_date: string | null;
  third_party_expiry_date: string | null;
  insurance_protect: boolean;
}

export interface Emission {
  id: number;
  expiry_date: string | null;
}

export interface FC {
  id: number;
  expiry_date: string | null;
}

export interface DentDetail {
  id: number;
  damage_type: string;
  severity: string | null;
  location: string;
  citation: string;
}

export interface DentImage {
  id: number;
  image_url: string;
  image_direction: 'front' | 'rear' | 'left' | 'right';
  has_damage: boolean;
  dentDetails: DentDetail[];
}

export interface Dent {
  id: number;
  subtype: string | null;
  dentImages: DentImage[];
}

export interface ExtendedWarranty {
  id: number;
  expiry_date: string | null;
  status?: string;
}

export interface Battery {
  id: number;
  health_status: string | null;
  voltage?: string | null;
  battery_expiry_date?: string | null;
}

export interface Tyre {
  id: number;
  condition: string | null;
  brand?: string | null;
}

export type LeadStatus = 'Hot' | 'Target' | 'Warm' | 'Cold' | 'Converted' | 'Qualified' | 'Reconnect' | 'Out of Reach' | 'Follow Up' | 'Confirmed' | 'Closed' | 'Lead Lost';
export type DisplayBadge = 'recommended' | 'not_recommended' | 'confirmed';
export type LeadType = 'internal' | 'external';
export type Module = 'ClickPolicy' | 'ClickDent' | 'VAS';
export type Submodule = 'Insurance' | 'Emission' | 'FC' | 'Dent' | 'Extended Warranty' | 'Battery' | 'Tyre' | 'ExtendedWarranty';

export interface Lead {
  /** null for a lead proposed by Check Status that Submit has not created yet. */
  id: number | null;
  /** Proposed by Check Status; created only when the SA submits. */
  is_preview?: boolean;
  /** An existing lead that the duplicate rule keeps (Submit will not create another). */
  existing?: boolean;
  lead_status: LeadStatus;
  display_badge?: DisplayBadge;
  lead_type: LeadType;
  lead_notes: string | null;
  created_at: string;
  updated_at: string;
  module: Module;
  submodule: Submodule;
  insurance?: Insurance;
  emission?: Emission;
  fc?: FC;
  dent?: Dent;
  extended_warranty?: ExtendedWarranty;
  battery?: Battery;
  tyre?: Tyre;
}

export interface VehicleDetailsData {
  vehicle: VehicleInfo;
  batch_date: string;
  leads: Lead[];
  total_leads: number;
}

/** Check Status result: a fresh RC Pro lookup and a preview. No leads are created yet. */
export interface VehicleLookupData {
  /** Send back with Submit; identifies the stored RC Pro response. */
  lookup_id: string;
  rc_available: boolean;
  source: 'live' | 'cache' | null;
  fetched_at: string;
  vehicle: VehicleInfo;
  /** Proposed leads (id null) and existing leads the duplicate rule keeps. */
  leads: Lead[];
  /** The vehicle's latest Dent lead of any age, shown for reference only. */
  dent_history: Lead | null;
  skipped: { submodule: string; reason: string }[];
}

export type VisitSubmitOutcome =
  | 'created'
  | 'confirmed_existing'
  | 'images_added'
  | 'skipped'
  | 'failed';

export interface VisitSubmitResult {
  rc_available: boolean;
  leads_created: number;
  results: {
    submodule: string;
    outcome: VisitSubmitOutcome;
    lead_id?: number;
    status?: string;
    reason?: string;
  }[];
}

export interface VehicleDetailsResponse {
  success: boolean;
  data: VehicleDetailsData;
  message?: string;
}
