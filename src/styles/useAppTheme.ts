/**
 * App Theme Hook
 * Provides easy access to centralized styles based on the user-selected theme.
 * Falls back to system color scheme when theme is set to 'system'.
 */

import { useUIStore } from '@/app/store';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppColors } from './colors';

export function useAppTheme() {
  const storedTheme = useUIStore((state) => state.theme);
  const systemColorScheme = useColorScheme() ?? 'light';

  const colorScheme =
    storedTheme === 'system' ? systemColorScheme : storedTheme;
  const isDark = colorScheme === 'dark';

  const colors = isDark ? AppColors.dark : AppColors.light;

  return {
    colors,
    isDark,
    colorScheme,
  };
}

// Type for the theme
export type AppTheme = ReturnType<typeof useAppTheme>;
