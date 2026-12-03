import { useWindowDimensions, ViewStyle } from 'react-native';

export const TABLET_BREAKPOINT = 768;
export const TABLET_CONTENT_MAX_WIDTH = 720;

export function useResponsive() {
  const { width, height } = useWindowDimensions();
  return {
    width,
    height,
    isTablet: width >= TABLET_BREAKPOINT,
    isLandscape: width > height,
  };
}

export function useTabletContentStyle(): ViewStyle | undefined {
  const { isTablet } = useResponsive();
  if (!isTablet) return undefined;
  return {
    width: '100%',
    maxWidth: TABLET_CONTENT_MAX_WIDTH,
    alignSelf: 'center',
  };
}
