/**
 * useLeadForm Hook
 * Manages lead form state and validation
 */

import { useState, useCallback } from 'react';
import {
  LeadFormData,
  LeadCreateRequest,
  LeadUpdateRequest,
  LEAD_TYPES,
  BATTERY_HEALTH_OPTIONS,
  TYRE_CONDITION_OPTIONS,
  DENT_SUBTYPE_OPTIONS,
  WARRANTY_STATUS_OPTIONS,
} from '@/types/lead';
import { Module, Submodule, LeadStatus, Lead } from '@/types/vehicle';
import { formatDateForAPI } from '@/services/leadApi';

interface UseLeadFormProps {
  mode: 'create' | 'edit';
  module: Module;
  submodule: Submodule;
  existingLead?: Lead;
  registrationNumber: string;
  vehicleInfo?: {
    make?: string;
    model?: string;
    color?: string;
    fuel_type?: string;
    body_type?: string;
    registered_date?: string;
  };
}

interface ValidationError {
  field: string;
  message: string;
}

export function useLeadForm({
  mode,
  module,
  submodule,
  existingLead,
  registrationNumber,
  vehicleInfo,
}: UseLeadFormProps) {
  // Initialize form data
  const [formData, setFormData] = useState<LeadFormData>(() => {
    if (existingLead) {
      return initializeFromExistingLead(existingLead, module, submodule);
    }
    return initializeEmptyForm(module, submodule);
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get lead type config
  const leadType = LEAD_TYPES.find(
    (lt) => lt.module === module && lt.submodule === submodule
  );

  // Update field helper
  const updateField = useCallback(<K extends keyof LeadFormData>(
    field: K,
    value: LeadFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    setErrors((prev) => prev.filter((e) => e.field !== field));
  }, []);

  // Validate form
  const validateForm = useCallback((): ValidationError[] => {
    const validationErrors: ValidationError[] = [];

    // Common validations
    if (!formData.leadStatus) {
      validationErrors.push({
        field: 'leadStatus',
        message: 'Lead status is required',
      });
    }

    // Module-specific validations
    switch (submodule) {
      case 'Insurance':
        if (!formData.firstPartyExpiryDate) {
          validationErrors.push({
            field: 'firstPartyExpiryDate',
            message: 'First party expiry date is required',
          });
        }
        break;

      case 'FC':
      case 'Emission':
        if (!formData.expiryDate) {
          validationErrors.push({
            field: 'expiryDate',
            message: 'Expiry date is required',
          });
        }
        break;

      case 'ExtendedWarranty':
        if (!formData.expiryDate) {
          validationErrors.push({
            field: 'expiryDate',
            message: 'Expiry date is required',
          });
        }
        break;

      case 'Battery':
        if (!formData.batteryHealth) {
          validationErrors.push({
            field: 'batteryHealth',
            message: 'Battery health status is required',
          });
        }
        break;

      case 'Tyre':
        if (!formData.tyreCondition) {
          validationErrors.push({
            field: 'tyreCondition',
            message: 'Tyre condition is required',
          });
        }
        break;

      case 'Dent':
        if (!formData.dentSubtype) {
          validationErrors.push({
            field: 'dentSubtype',
            message: 'Dent subtype is required',
          });
        }
        break;
    }

    return validationErrors;
  }, [formData, submodule]);

  // Prepare create request payload
  const prepareCreatePayload = useCallback((): LeadCreateRequest => {
    const lead: LeadCreateRequest['leads'][0] = {
      module,
      submodule,
      lead_status: formData.leadStatus,
      lead_notes: formData.leadNotes || undefined,
    };

    // Add module-specific data
    switch (submodule) {
      case 'Insurance':
        lead.insurance = {
          insurance_provider: formData.insuranceProvider,
          first_party_expiry_date: formatDateForAPI(formData.firstPartyExpiryDate),
          third_party_expiry_date: formatDateForAPI(formData.thirdPartyExpiryDate),
          insurance_protect: formData.insuranceProtect,
        };
        break;

      case 'FC':
        lead.fc = {
          expiry_date: formatDateForAPI(formData.expiryDate),
        };
        break;

      case 'Emission':
        lead.emission = {
          expiry_date: formatDateForAPI(formData.expiryDate),
        };
        break;

      case 'Extended Warranty':
      case 'ExtendedWarranty':
        lead.extendedWarranty = {
          expiry_date: formatDateForAPI(formData.expiryDate),
          status: formData.warrantyStatus,
        };
        break;

      case 'Battery':
        lead.battery = {
          health_status: formData.batteryHealth,
          voltage: formData.batteryVoltage,
        };
        break;

      case 'Tyre':
        lead.tyre = {
          condition: formData.tyreCondition,
          brand: formData.tyreBrand,
        };
        break;

      case 'Dent':
        lead.dent = {
          subtype: formData.dentSubtype,
        };
        break;
    }

    return {
      registration_number: registrationNumber,
      vehicle_info: {
        make: vehicleInfo?.make,
        model: vehicleInfo?.model,
        color: vehicleInfo?.color,
        fuel_type: vehicleInfo?.fuel_type,
        body_type: vehicleInfo?.body_type,
        registered_date: vehicleInfo?.registered_date,
      },
      leads: [lead],
    };
  }, [formData, module, submodule, registrationNumber, vehicleInfo]);

  // Prepare update request payload
  const prepareUpdatePayload = useCallback((): LeadUpdateRequest => {
    const payload: LeadUpdateRequest = {
      lead_status: formData.leadStatus,
      lead_notes: formData.leadNotes || undefined,
    };

    switch (submodule) {
      case 'Insurance':
        payload.insurance = {
          insurance_provider: formData.insuranceProvider,
          first_party_expiry_date: formatDateForAPI(formData.firstPartyExpiryDate),
          third_party_expiry_date: formatDateForAPI(formData.thirdPartyExpiryDate),
          insurance_protect: formData.insuranceProtect,
        };
        break;

      case 'FC':
        payload.fc = {
          expiry_date: formatDateForAPI(formData.expiryDate),
        };
        break;

      case 'Emission':
        payload.emission = {
          expiry_date: formatDateForAPI(formData.expiryDate),
        };
        break;

      case 'ExtendedWarranty':
        payload.extendedWarranty = {
          expiry_date: formatDateForAPI(formData.expiryDate),
          status: formData.warrantyStatus,
        };
        break;

      case 'Battery':
        payload.battery = {
          health_status: formData.batteryHealth,
          voltage: formData.batteryVoltage,
        };
        break;

      case 'Tyre':
        payload.tyre = {
          condition: formData.tyreCondition,
          brand: formData.tyreBrand,
        };
        break;

      case 'Dent':
        payload.dent = {
          subtype: formData.dentSubtype,
        };
        break;
    }

    return payload;
  }, [formData, submodule]);

  return {
    formData,
    updateField,
    errors,
    setErrors,
    isSubmitting,
    setIsSubmitting,
    validateForm,
    prepareCreatePayload,
    prepareUpdatePayload,
    leadType,
  };
}

// Helper to initialize form from existing lead
function initializeFromExistingLead(
  lead: Lead,
  module: Module,
  submodule: Submodule
): LeadFormData {
  const base: LeadFormData = {
    module,
    submodule,
    leadStatus: lead.lead_status,
    leadNotes: lead.lead_notes || '',
  };

  switch (submodule) {
    case 'Insurance':
      return {
        ...base,
        insuranceProvider: lead.insurance?.insurance_provider || '',
        firstPartyExpiryDate: lead.insurance?.first_party_expiry_date || '',
        thirdPartyExpiryDate: lead.insurance?.third_party_expiry_date || '',
        insuranceProtect: lead.insurance?.insurance_protect || false,
      };

    case 'FC':
      return {
        ...base,
        expiryDate: lead.fc?.expiry_date || '',
      };

    case 'Emission':
      return {
        ...base,
        expiryDate: lead.emission?.expiry_date || '',
      };

    case 'Extended Warranty':
    case 'ExtendedWarranty':
      return {
        ...base,
        expiryDate: lead.extended_warranty?.expiry_date || '',
        warrantyStatus: lead.extended_warranty?.status || '',
      };

    case 'Battery':
      return {
        ...base,
        batteryHealth: lead.battery?.health_status || '',
        batteryVoltage: lead.battery?.voltage || '',
      };

    case 'Tyre':
      return {
        ...base,
        tyreCondition: lead.tyre?.condition || '',
        tyreBrand: lead.tyre?.brand || '',
      };

    case 'Dent':
      return {
        ...base,
        dentSubtype: lead.dent?.subtype || '',
        dentImages: [],
      };

    default:
      return base;
  }
}

// Helper to initialize empty form
function initializeEmptyForm(module: Module, submodule: Submodule): LeadFormData {
  const base: LeadFormData = {
    module,
    submodule,
    leadStatus: 'Warm' as LeadStatus,
    leadNotes: '',
  };

  switch (submodule) {
    case 'Dent':
      return { ...base, dentImages: [] };
    default:
      return base;
  }
}

// Export constants for use in components
export {
  BATTERY_HEALTH_OPTIONS,
  TYRE_CONDITION_OPTIONS,
  DENT_SUBTYPE_OPTIONS,
  WARRANTY_STATUS_OPTIONS,
};
