/**
 * Extended spacing system
 * Re-exports theme spacing and adds utility helpers
 */

import { Spacing as ThemeSpacing, BorderRadius as ThemeBorderRadius } from '@/theme';

// Re-export theme values
export const Spacing = ThemeSpacing;
export const BorderRadius = ThemeBorderRadius;

// Additional spacing utilities
export const SpacingUtil = {
  // Common layout gaps
  gap: {
    xs: ThemeSpacing.xs,
    sm: ThemeSpacing.sm,
    md: ThemeSpacing.md,
    lg: ThemeSpacing.lg,
    xl: ThemeSpacing.xl,
  },

  // Screen padding
  screen: {
    horizontal: ThemeSpacing.lg,
    vertical: ThemeSpacing.md,
  },

  // Card padding
  card: {
    padding: ThemeSpacing.md,
    paddingLarge: ThemeSpacing.lg,
  },

  // Input padding
  input: {
    horizontal: ThemeSpacing.md,
    vertical: ThemeSpacing.sm,
  },

  // Button padding
  button: {
    horizontal: ThemeSpacing.lg,
    vertical: ThemeSpacing.md,
    horizontalSmall: ThemeSpacing.md,
    verticalSmall: ThemeSpacing.sm,
  },

  // List item
  listItem: {
    padding: ThemeSpacing.md,
    paddingLarge: ThemeSpacing.lg,
  },
} as const;

// Common border radius values
export const BorderRadiusUtil = {
  // Standard radiuses
  none: 0,
  xs: ThemeBorderRadius.sm,
  sm: ThemeBorderRadius.md,
  md: ThemeBorderRadius.lg,
  lg: ThemeBorderRadius.xl,
  full: ThemeBorderRadius.full,

  // Specific use cases
  input: ThemeBorderRadius.md,
  button: ThemeBorderRadius.lg,
  card: ThemeBorderRadius.lg,
  modal: ThemeBorderRadius.xl,
  avatar: ThemeBorderRadius.full,
} as const;

// Common dimension values
export const Dimensions = {
  // Icon sizes
  icon: {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  // Button heights
  button: {
    xs: 32,
    sm: 40,
    md: 48,
    lg: 56,
    xl: 64,
  },

  // Input heights
  input: {
    sm: 40,
    md: 48,
    lg: 56,
  },

  // Header heights
  header: {
    small: 48,
    medium: 56,
    large: 64,
  },

  // Avatar sizes
  avatar: {
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
  },

  // Card
  card: {
    minHeight: 80,
  },

  // Drawer
  drawer: {
    width: 300,
    widthLarge: 320,
  },
} as const;
