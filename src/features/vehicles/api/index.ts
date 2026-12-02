/**
 * Vehicle API Module
 * Centralized exports for all vehicle-related API functions.
 */

export { getVehicleDetails, getVehicleDetailsByRegistration, getVehicleHistory } from './details.api';
export { uploadManualDentImages, uploadDentImagesToLead } from './images.api';
export { createManualVehicleLead, getRecommendedLeads, updateLeadStatus } from './leads.api';
export { searchVehicles } from './search.api';
export { lookupVehicle, submitVisit } from './visit.api';
export type { SubmitVisitParams } from './visit.api';
export { isValidPlateFormat } from './utils';

