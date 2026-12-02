/**
 * Global structural style fragments (Layer 2)
 * No color values — colors always via useAppTheme() inline.
 * Use via spread: { ...Layout.flexRow, marginTop: 8 }
 */

import { StyleSheet } from 'react-native';
import { AppShadows } from './shadows';
import { BorderRadius, Spacing } from './spacing';
import { FontSizes, FontWeights } from './typography';

// ---------------------------------------------------------------------------
// Layout primitives — used in 24–39 files
// ---------------------------------------------------------------------------
export const Layout = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexRowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flexCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenPadding: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  screenContent: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  separator: {
    height: 1,
    // backgroundColor applied inline via useAppTheme()
  },
});

// ---------------------------------------------------------------------------
// Card patterns — used in 12+ files
// ---------------------------------------------------------------------------
export const CardStyles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    ...AppShadows.md,
  },
  flat: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    // borderColor applied inline
  },
  compact: {
    borderRadius: BorderRadius.md,
    padding: Spacing.sm,
    ...AppShadows.sm,
  },
});

// ---------------------------------------------------------------------------
// Input patterns — used in 19 files
// ---------------------------------------------------------------------------
export const InputStyles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    // borderColor + backgroundColor applied inline
  },
  label: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    marginBottom: Spacing.xs,
    // color applied inline
  },
  errorText: {
    fontSize: FontSizes.xs,
    marginTop: Spacing.xs,
    // color applied inline via colors.semantic.error
  },
});

// ---------------------------------------------------------------------------
// Overlay / Modal patterns — used in 9 files
// ---------------------------------------------------------------------------
export const OverlayStyles = StyleSheet.create({
  modal: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    // backgroundColor applied inline via colors.background.backdrop
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    // backgroundColor applied inline
  },
});
