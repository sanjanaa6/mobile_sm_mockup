/**
 * Form-factor helpers for iPad and large-screen layouts.
 *
 * `useWindowDimensions` is used rather than `Dimensions.get`, because it
 * re-renders on rotation and on iPad Split View resizes; `Dimensions.get`
 * returns a one-off snapshot taken at module load.
 */

import { useWindowDimensions, ViewStyle } from 'react-native';

/** Width at or above which the layout is treated as a tablet. */
export const TABLET_BREAKPOINT = 768;

/**
 * Max content width on a tablet. Text columns wider than roughly this become
 * tiring to read, so content is centred inside the window instead of stretched.
 */
export const TABLET_CONTENT_MAX_WIDTH = 720;

export interface Responsive {
  width: number;
  height: number;
  isTablet: boolean;
  isLandscape: boolean;
}

export function useResponsive(): Responsive {
  const { width, height } = useWindowDimensions();

  return {
    width,
    height,
    isTablet: width >= TABLET_BREAKPOINT,
    isLandscape: width > height,
  };
}

/**
 * Style that centres a screen's content in a readable column on a tablet, and
 * does nothing on a phone.
 *
 * Each screen owns its own scroll/content wrapper rather than sharing one
 * (`ScreenContainer` exists but no screen uses it), so this is applied per
 * screen — on a ScrollView's `contentContainerStyle`, or on the content View.
 * Returns `undefined` on phones so it can be spread into a style array without
 * changing phone layout at all.
 */
export function useTabletContentStyle(): ViewStyle | undefined {
  const { isTablet } = useResponsive();

  if (!isTablet) return undefined;

  return {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  };
}
