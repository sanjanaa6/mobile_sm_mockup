/**
 * Color definitions for light and dark modes
 */

const tintColorLight = '#0F172A';
const tintColorDark = '#F8FAFC';

export const Colors = {
  light: {
    text: '#0F172A',
    background: '#F8FAFC',
    backgroundTop: '#F8FAFC',
    tint: tintColorLight,
    icon: '#64748B',
    tabIconDefault: '#64748B',
    tabIconSelected: tintColorLight,
    border: '#E2E8F0',
    card: '#FFFFFF',
    error: '#DC2626',
    success: '#059669',
    warning: '#D97706',
    inputText: '#0F172A',
    placeholder: '#64748B',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    backgroundTop: '#1a1f2e',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    border: '#374151',
    card: '#1F2937',
    error: '#DC2626',
    success: '#059669',
    warning: '#D97706',
    inputText: '#F3F4F6',
    placeholder: '#9CA3AF',
  },
};

export type ColorScheme = 'light' | 'dark';
export type ThemeColors = typeof Colors.light;
