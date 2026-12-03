export const AppColors = {
  light: {
    brand: {
      primary: '#0a7ea4',
      primaryDark: '#096e87',
      primaryLight: '#0a9fc4',
    },
    semantic: {
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      info: '#3B82F6',
    },
    background: {
      primary: '#FFFFFF',
      secondary: '#F9FAFB',
      tertiary: '#F3F4F6',
      card: '#FFFFFF',
    },
    text: {
      primary: '#11181C',
      secondary: '#4B5563',
      tertiary: '#6B7280',
      inverse: '#FFFFFF',
      link: '#0a7ea4',
    },
    border: {
      default: '#E5E7EB',
      light: '#E5E7EB',
      medium: '#D1D5DB',
    },
  },
} as const;

export function useAppTheme() {
  return {
    colors: AppColors.light,
    isDark: false,
    colorScheme: 'light' as const,
  };
}
