/**
 * Styles barrel export
 * Centralized styling system for the app
 */

// Colors
export { AppColorScheme, AppColors, AppColorsDark, AppColorsLight } from './colors';

// Hooks
export { AppTheme, useAppTheme } from './useAppTheme';

// Shadows
export { AppShadows, ShadowVariant, createShadow } from './shadows';

// Spacing & Dimensions
export {
    BorderRadius, BorderRadiusUtil,
    Dimensions, Spacing, SpacingUtil
} from './spacing';

// Typography
export {
    FontSizes,
    FontWeights, Fonts, TextAlign, TextStyles, TextTransform,
    TextVariant, createTextStyle
} from './typography';

// Global structural style fragments (Layer 2 — no colors)
export { CardStyles, InputStyles, Layout, OverlayStyles } from './globalStyles';

// Convenience re-exports from theme
export { Colors } from '@/theme/colors';
