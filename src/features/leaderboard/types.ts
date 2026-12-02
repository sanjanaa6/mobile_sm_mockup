export type Period = 'daily' | 'weekly' | 'monthly';

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  name: string;
  leads_created: number;
  leads_confirmed: number;
  leads_qualified: number;
  leads_opened: number;
  actual_revenue: number;
  estimated_revenue: number;
  is_me: boolean;
}

export interface LeaderboardServiceResult {
  period: Period;
  date_range: { from: string; to: string };
  total_sas: number;
  leaderboard: LeaderboardEntry[];
}

export interface LeaderboardResponse {
  success: boolean;
  data: LeaderboardServiceResult;
}
