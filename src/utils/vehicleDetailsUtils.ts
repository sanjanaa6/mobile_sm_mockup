/**
 * Vehicle Details Utilities
 * Helper functions for processing vehicle details data
 */

import { Insurance, Emission, FC, Lead } from '@/types/vehicle';

/**
 * Determine policy status based on expiry date
 */
export function getPolicyStatus(expiryDate: string | null): string {
  if (!expiryDate) return 'Not Recommended';
  
  const expiry = new Date(expiryDate);
  const today = new Date();
  const diffTime = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 0) return 'Not Recommended';
  if (diffDays <= 30) return 'Accuracy Check';
  return 'Recommended';
}

/**
 * Format date to readable string
 */
export function formatDate(dateString: string | null): string {
  if (!dateString) return 'N/A';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

/**
 * Find specific lead by submodule
 */
export function findLeadBySubmodule(leads: Lead[], submodule: string): Lead | undefined {
  const normalizedSearch = submodule.toLowerCase().replace(/\s+/g, '');
  return leads.find(lead => {
    const normalizedLead = lead.submodule.toLowerCase().replace(/\s+/g, '');
    return normalizedLead === normalizedSearch;
  });
}

/**
 * Determine VAS status
 */
export function getVASStatus(expiryDate: string | null, healthStatus: string | null): string {
  if (healthStatus) {
    return healthStatus === 'Healthy' || healthStatus.toLowerCase().includes('good')
      ? 'Healthy'
      : 'Recommended';
  }
  
  if (!expiryDate) return 'Active';
  
  const expiry = new Date(expiryDate);
  const today = new Date();
  
  if (expiry > today) return 'Active';
  return 'Not Recommended';
}
