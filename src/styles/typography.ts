/**
 * Typography system
 * Re-exports theme typography and adds text style variants
 */

import { Fonts, FontSizes, FontWeights } from '@/theme/typography';
import { TextStyle } from 'react-native';

// Re-export theme values
export { Fonts, FontSizes, FontWeights };

// Pre-defined text style variants
export const TextStyles: Record<string, TextStyle> = {
  // Headings
  h1: {
    fontSize: FontSizes['4xl'],
    fontWeight: FontWeights.bold,
    lineHeight: FontSizes['4xl'] * 1.2,
  },
  h2: {
    fontSize: FontSizes['3xl'],
    fontWeight: FontWeights.bold,
    lineHeight: FontSizes['3xl'] * 1.2,
  },
  h3: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.semibold,
    lineHeight: FontSizes['2xl'] * 1.25,
  },
  h4: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.semibold,
    lineHeight: FontSizes.xl * 1.3,
  },
  h5: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    lineHeight: FontSizes.lg * 1.4,
  },
  h6: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    lineHeight: FontSizes.base * 1.4,
  },

  // Body text
  body: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.base * 1.5,
  },
  bodySmall: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.sm * 1.5,
  },
  bodyLarge: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.lg * 1.5,
  },

  // Labels
  label: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    lineHeight: FontSizes.sm * 1.4,
  },
  labelSmall: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
    lineHeight: FontSizes.xs * 1.4,
  },

  // Special
  caption: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.xs * 1.4,
  },
  overline: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
    lineHeight: FontSizes.xs * 1.4,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // Button text
  button: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    lineHeight: FontSizes.base,
  },
  buttonSmall: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    lineHeight: FontSizes.sm,
  },

  // Input text
  input: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.base,
  },

  // Number displays (for large numbers like counts)
  display: {
    fontSize: FontSizes['3xl'],
    fontWeight: FontWeights.bold,
    lineHeight: FontSizes['3xl'],
  },
  displayLarge: {
    fontSize: FontSizes['4xl'],
    fontWeight: FontWeights.bold,
    lineHeight: FontSizes['4xl'],
  },
};

// Helper to create custom text style
export function createTextStyle(
  size: number,
  weight: typeof FontWeights[keyof typeof FontWeights] = FontWeights.normal,
  lineHeightMultiplier: number = 1.5
): TextStyle {
  return {
    fontSize: size,
    fontWeight: weight,
    lineHeight: size * lineHeightMultiplier,
  };
}

// Text alignment
export const TextAlign = {
  left: 'left' as const,
  center: 'center' as const,
  right: 'right' as const,
  justify: 'justify' as const,
};

// Text transform
export const TextTransform = {
  none: 'none' as const,
  uppercase: 'uppercase' as const,
  lowercase: 'lowercase' as const,
  capitalize: 'capitalize' as const,
};

export type TextVariant = keyof typeof TextStyles;
