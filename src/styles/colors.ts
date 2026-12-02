/**
 * Extended color palette
 * Centralizes all colors used across the app beyond basic theme
 */

import { Colors } from '@/theme/colors';

const light = Colors.light;
const dark = Colors.dark;

export const AppColors = {
  light: {
    // Brand colors — aligned with service_metrik_fe_admin neutral obsidian slate
    brand: {
      primary: '#0F172A',
      primaryDark: '#020617',
      primaryLight: '#334155',
    },

    // Semantic colors
    semantic: {
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626',
      info: '#2563EB',
    },

    // Background variations
    background: {
      primary: '#F8FAFC',
      secondary: '#F8FAFC',
      tertiary: '#F1F5F9',
      card: '#FFFFFF',
      overlay: 'rgba(15, 23, 42, 0.5)',
      backdrop: 'rgba(15, 23, 42, 0.3)',
    },

    // Text colors
    text: {
      primary: '#0F172A',
      secondary: '#64748B',
      tertiary: '#94A3B8',
      inverse: '#FFFFFF',
      link: '#0F172A',
    },

    // Border colors
    border: {
      default: '#E2E8F0',
      light: '#E2E8F0',
      medium: '#CBD5E1',
      dark: '#94A3B8',
    },

    // Status colors
    status: {
      hot: '#DC2626',
      target: '#D97706',
      warm: '#2563EB',
      cold: '#64748B',
      converted: '#059669',
    },

    // Header/Drawer — crisp white PageHeader matching web frontend
    header: {
      background: '#FFFFFF',
      text: '#0F172A',
      icon: '#0F172A',
    },

    // Module colors (from lead types)
    module: {
      insurance: '#3B82F6',
      fc: '#10B981',
      emission: '#22C55E',
      dent: '#EF4444',
      extendedWarranty: '#8B5CF6',
      battery: '#F59E0B',
      tyre: '#6B7280',
    },

    // Lead status badge colors
    leadStatus: {
      TARGET: { bg: '#FEE2E2', text: '#991B1B', border: '#FCA5A5' },
      HOT:    { bg: '#FEF3C7', text: '#92400E', border: '#FCD34D' },
      WARM:   { bg: '#DBEAFE', text: '#1E40AF', border: '#93C5FD' },
      COLD:   { bg: '#E0E7FF', text: '#3730A3', border: '#A5B4FC' },
      LOST:   { bg: '#F3F4F6', text: '#374151', border: '#D1D5DB' },
    },

    // Lead type badge colors
    leadType: {
      INTERNAL: { bg: '#DBEAFE', text: '#1E40AF', border: '#93C5FD' },
      EXTERNAL: { bg: '#D1FAE5', text: '#065F46', border: '#6EE7B7' },
    },

    // Misc
    misc: {
      white: '#FFFFFF',
      black: '#000000',
      transparent: 'transparent',
      divider: '#E5E7EB',
      disabled: '#9CA3AF',
      placeholder: light.placeholder,
      shimmer: 'rgba(255,255,255,0.3)',
    },
  },

  dark: {
    // Brand colors
    brand: {
      primary: '#0a7ea4',
      primaryDark: '#096e87',
      primaryLight: '#0a9fc4',
    },

    // Semantic colors
    semantic: {
      success: '#059669',
      warning: '#D97706',
      error: '#DC2626',
      info: '#2563EB',
    },

    // Background variations
    background: {
      primary: dark.background,
      secondary: '#1F2937',
      tertiary: '#374151',
      card: dark.card,
      overlay: 'rgba(0, 0, 0, 0.7)',
      backdrop: 'rgba(0, 0, 0, 0.5)',
    },

    // Text colors
    text: {
      primary: dark.text,
      secondary: '#9CA3AF',
      tertiary: '#6B7280',
      inverse: '#000000',
      link: dark.tint,
    },

    // Border colors
    border: {
      default: dark.border,
      light: '#374151',
      medium: '#4B5563',
      dark: '#6B7280',
    },

    // Status colors
    status: {
      hot: '#EF4444',
      target: '#F59E0B',
      warm: '#3B82F6',
      cold: '#6B7280',
      converted: '#10B981',
    },

    // Header/Drawer
    header: {
      background: '#1A202C',
      text: '#FFFFFF',
      icon: '#FFFFFF',
    },

    // Module colors
    module: {
      insurance: '#3B82F6',
      fc: '#10B981',
      emission: '#22C55E',
      dent: '#EF4444',
      extendedWarranty: '#8B5CF6',
      battery: '#F59E0B',
      tyre: '#6B7280',
    },

    // Lead status badge colors
    leadStatus: {
      TARGET: { bg: '#7F1D1D', text: '#FCA5A5', border: '#991B1B' },
      HOT:    { bg: '#78350F', text: '#FCD34D', border: '#92400E' },
      WARM:   { bg: '#1E3A5F', text: '#93C5FD', border: '#1E40AF' },
      COLD:   { bg: '#1E1B4B', text: '#A5B4FC', border: '#3730A3' },
      LOST:   { bg: '#374151', text: '#D1D5DB', border: '#4B5563' },
    },

    // Lead type badge colors
    leadType: {
      INTERNAL: { bg: '#1E3A5F', text: '#93C5FD', border: '#1E40AF' },
      EXTERNAL: { bg: '#064E3B', text: '#6EE7B7', border: '#065F46' },
    },

    // Misc
    misc: {
      white: '#FFFFFF',
      black: '#000000',
      transparent: 'transparent',
      divider: '#374151',
      disabled: '#6B7280',
      placeholder: dark.placeholder,
      shimmer: 'rgba(255,255,255,0.08)',
    },
  },
};

export type AppColorScheme = 'light' | 'dark';
export type AppColorsLight = typeof AppColors.light;
export type AppColorsDark = typeof AppColors.dark;
