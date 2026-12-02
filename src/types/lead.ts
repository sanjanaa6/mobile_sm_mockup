/**
 * Lead type definitions for lead management
 */

import { Module, Submodule, LeadStatus, Lead } from './vehicle';

export interface LeadFormData {
  module: Module;
  submodule: Submodule;
  leadStatus: LeadStatus;
  leadNotes: string;
  // Insurance
  insuranceProvider?: string;
  firstPartyExpiryDate?: string;
  thirdPartyExpiryDate?: string;
  insuranceProtect?: boolean;
  // Expiry-based (FC, Emission, Warranty)
  expiryDate?: string;
  // Extended Warranty
  warrantyStatus?: string;
  // Battery
  batteryHealth?: string;
  batteryVoltage?: string;
  // Tyre
  tyreCondition?: string;
  tyreBrand?: string;
  // Dent
  dentSubtype?: string;
  dentImages?: DentImageUpload[];
}

export interface DentImageUpload {
  direction: 'front' | 'rear' | 'left' | 'right';
  hasDamage: boolean;
  localUri?: string;
  damageDetails?: {
    type: string;
    location: string;
    severity: string;
    citation: string;
  }[];
}

export interface LeadTypeOption {
  module: Module;
  submodule: Submodule;
  label: string;
  description: string;
  icon: string;
  color: string;
}

export interface LeadCreateRequest {
  registration_number: string;
  vehicle_info: {
    make?: string;
    model?: string;
    color?: string;
    fuel_type?: string;
    body_type?: string;
    registered_date?: string;
    vin_number?: string;
    chassis_number?: string;
    engine_number?: string;
  };
  leads: Array<{
    module: Module;
    submodule: Submodule;
    lead_status: LeadStatus;
    lead_notes?: string;
    insurance?: {
      insurance_provider?: string;
      first_party_expiry_date?: string;
      third_party_expiry_date?: string;
      insurance_protect?: boolean;
    };
    emission?: {
      expiry_date?: string;
    };
    fc?: {
      expiry_date?: string;
    };
    extendedWarranty?: {
      expiry_date?: string;
      status?: string;
    };
    battery?: {
      health_status?: string;
      voltage?: string;
    };
    tyre?: {
      condition?: string;
      brand?: string;
    };
    dent?: {
      subtype?: string;
    };
  }>;
}

export interface LeadCreateResponse {
  success: boolean;
  data: {
    vehicle_id: number;
    registration_number: string;
    created_leads: Array<{
      id: number;
      submodule: string;
      status: string;
    }>;
    failed_leads: Array<{
      submodule: string;
      reason: string;
    }>;
    total_created: number;
    total_failed: number;
  };
  message?: string;
}

export interface LeadCheckResult {
  exists: boolean;
  leadId?: number;
  leadData?: Lead;
}

export interface LeadUpdateRequest {
  lead_status?: LeadStatus;
  lead_notes?: string;
  insurance?: {
    insurance_provider?: string;
    first_party_expiry_date?: string;
    third_party_expiry_date?: string;
    insurance_protect?: boolean;
  };
  emission?: {
    expiry_date?: string;
  };
  fc?: {
    expiry_date?: string;
  };
  extendedWarranty?: {
    expiry_date?: string;
    status?: string;
  };
  battery?: {
    health_status?: string;
    voltage?: string;
  };
  tyre?: {
    condition?: string;
    brand?: string;
  };
  dent?: {
    subtype?: string;
  };
}

export interface LeadUpdateResponse {
  success: boolean;
  data?: Lead;
  message?: string;
}

export const LEAD_TYPES: LeadTypeOption[] = [
  {
    module: 'ClickPolicy',
    submodule: 'Insurance',
    label: 'Insurance',
    description: 'First & Third Party Coverage',
    icon: 'shield-checkmark',
    color: '#3B82F6',
  },
  {
    module: 'ClickPolicy',
    submodule: 'FC',
    label: 'Fitness Certificate',
    description: 'Vehicle FC Status',
    icon: 'document-text',
    color: '#10B981',
  },
  {
    module: 'ClickPolicy',
    submodule: 'Emission',
    label: 'Emission',
    description: 'Pollution Certificate',
    icon: 'leaf',
    color: '#22C55E',
  },
  {
    module: 'ClickDent',
    submodule: 'Dent',
    label: 'Dent & Paint',
    description: 'Body Damage Assessment',
    icon: 'car',
    color: '#EF4444',
  },
  {
    module: 'ClickPolicy',
    submodule: 'ExtendedWarranty',
    label: 'Extended Warranty',
    description: 'Warranty Coverage',
    icon: 'shield',
    color: '#8B5CF6',
  },
  {
    module: 'ClickPolicy',
    submodule: 'Battery',
    label: 'Battery',
    description: 'Battery Health Check',
    icon: 'battery-full',
    color: '#F59E0B',
  },
  {
    module: 'ClickPolicy',
    submodule: 'Tyre',
    label: 'Tyre',
    description: 'Tyre Condition Check',
    icon: 'disc',
    color: '#6B7280',
  },
];

export const LEAD_STATUS_OPTIONS: { value: LeadStatus; label: string; color: string }[] = [
  { value: 'Hot', label: 'Hot', color: '#EF4444' },
  { value: 'Target', label: 'Target', color: '#F59E0B' },
  { value: 'Warm', label: 'Warm', color: '#3B82F6' },
  { value: 'Cold', label: 'Cold', color: '#6B7280' },
];

export const BATTERY_HEALTH_OPTIONS = ['Good', 'Fair', 'Poor'];
export const TYRE_CONDITION_OPTIONS = ['New', 'Good', 'Fair', 'Poor'];
export const DENT_SUBTYPE_OPTIONS = ['Scratch', 'Dent', 'Broken', 'Paint Damage'];
export const WARRANTY_STATUS_OPTIONS = ['Active', 'Expired', 'Pending'];
