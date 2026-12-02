import { Period } from './types';

export interface BranchStats {
  ai_captured_leads: number;
  sa_captured_leads: number;
  total_qualified_leads: number;
  total_converted_leads: number;
  qualified_revenue: number;
  converted_revenue: number;
}

export interface BranchStatsData {
  period: Period;
  date_range: { from: string; to: string };
  branch_id: number;
  stats: BranchStats;
}

export interface BranchStatsResponse {
  success: boolean;
  data: BranchStatsData;
}
