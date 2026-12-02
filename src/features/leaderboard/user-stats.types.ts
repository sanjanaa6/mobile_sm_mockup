export interface UserStats {
  date: string;
  leads_captured: number;
  leads_confirmed: number;
  leads_opened: number;
  leads_qualified: number;
  lead_capture_incentive: number;
  revenue_generated: number;
}

export interface UserStatsResponse {
  success: boolean;
  data: UserStats;
}
