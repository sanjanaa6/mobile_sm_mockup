/**
 * Exact Color & Design Tokens aligned with service_metrik_fe_admin
 * - Neutral white/slate chrome with primary obsidian (#0F172A, matching --primary oklch(0.205 0 0) in index.css)
 * - Selective semantic colors ONLY for Dashboard heroes/bars & status pills
 */
export const FEColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  muted: '#F1F5F9',
  mutedAlt: '#F4F4F5',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  // Primary Action & Navigation Chrome matching index.css --primary
  primary: '#0F172A',
  primaryHover: '#1E293B',
  primaryLight: '#334155',
  primarySoftBg: '#F1F5F9',
  primarySoftBorder: '#CBD5E1',
  primaryIconBg: '#F1F5F9',
  primaryForeground: '#FFFFFF',

  // Typography
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textSubtle: '#94A3B8',

  // Semantic Pill & Dashboard Tokens (from status-flag.tsx, incentives/ui.tsx, overview sections)
  successBg: '#ECFDF5',
  successBorder: '#A7F3D0',
  successText: '#059669',
  successStrong: '#10B981',

  warningBg: '#FFFBEB',
  warningBorder: '#FDE68A',
  warningText: '#B45309',
  warningStrong: '#F59E0B',

  dangerBg: '#FEF2F2',
  dangerBorder: '#FECACA',
  dangerText: '#DC2626',
  dangerStrong: '#EF4444',

  roseBg: '#FFF1F2',
  roseBorder: '#FECDD3',
  roseText: '#E11D48',
  roseStrong: '#F43F5E',

  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',
  infoText: '#1D4ED8',
  infoStrong: '#3B82F6',

  tealBg: '#F0FDFA',
  tealBorder: '#99F6E4',
  tealText: '#0D9488',
  tealStrong: '#14B8A6',

  orangeBg: '#FFF7ED',
  orangeBorder: '#FED7AA',
  orangeText: '#EA580C',

  indigoBg: '#EEF2FF',
  indigoBorder: '#C7D2FE',
  indigoText: '#4F46E5',

  purpleBg: '#FAF5FF',
  purpleBorder: '#E9D5FF',
  purpleText: '#9333EA',
  purpleStrong: '#A855F7',

  // Dashboard Hero Gradients (revenue-metrics-section.tsx & captured-lead-overview-section.tsx)
  emeraldGradientStart: '#10B981',
  emeraldGradientEnd: '#0D9488',
  indigoGradientStart: '#4F46E5',
  indigoGradientEnd: '#9333EA',
} as const;

export const SUBMODULE_REVENUE_COLORS: Record<string, string> = {
  Insurance: '#A855F7',
  Dent: '#3B82F6',
  'Extended Warranty': '#EF4444',
  Battery: '#22C55E',
  FC: '#F59E0B',
  Emission: '#06B6D4',
};

export const FERadius = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 14,
  full: 999,
} as const;

export const FESpacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
} as const;
