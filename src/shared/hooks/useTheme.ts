import { useColorScheme } from 'react-native';
import { theme } from '../config/theme';

/**
 * Custom hook to access theme values with color scheme support
 * 
 * @example
 * const { colors, spacing, typography } = useTheme();
 * <View style={{ backgroundColor: colors.background.light, padding: spacing.md }}>
 */
export const useTheme = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return {
    theme,
    colors: theme.colors,
    spacing: theme.spacing,
    borderRadius: theme.borderRadius,
    typography: theme.typography,
    shadows: theme.shadows,
    zIndex: theme.zIndex,
    isDark,
    colorScheme: isDark ? 'dark' : 'light',
  };
};
