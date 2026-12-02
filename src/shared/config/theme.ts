/**
 * Centralized Theme Configuration
 * 
 * This is the single source of truth for all design tokens in the application.
 * Use these values instead of hardcoded colors, spacing, or typography.
 */

export const theme = {
  colors: {
    // Primary Brand Colors
    primary: {
      50: '#E3F2FD',
      100: '#BBDEFB',
      200: '#90CAF9',
      300: '#64B5F6',
      400: '#42A5F5',
      500: '#2196F3', // Main brand color
      600: '#1E88E5',
      700: '#1976D2',
      800: '#1565C0',
      900: '#0D47A1',
    },
    
    // Secondary/Accent Colors
    secondary: {
      50: '#FFF3E0',
      100: '#FFE0B2',
      200: '#FFCC80',
      300: '#FFB74D',
      400: '#FFA726',
      500: '#FF9800', // Accent color
      600: '#FB8C00',
      700: '#F57C00',
      800: '#EF6C00',
      900: '#E65100',
    },
    
    // Semantic Colors
    success: {
      50: '#E8F5E9',
      100: '#C8E6C9',
      500: '#4CAF50',
      600: '#43A047',
      700: '#388E3C',
    },
    error: {
      50: '#FFEBEE',
      100: '#FFCDD2',
      500: '#F44336',
      600: '#E53935',
      700: '#D32F2F',
    },
    warning: {
      50: '#FFF3E0',
      100: '#FFE0B2',
      500: '#FF9800',
      600: '#FB8C00',
      700: '#F57C00',
    },
    info: {
      50: '#E3F2FD',
      100: '#BBDEFB',
      500: '#2196F3',
      600: '#1E88E5',
      700: '#1976D2',
    },
    
    // Grayscale
    gray: {
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#EEEEEE',
      300: '#E0E0E0',
      400: '#BDBDBD',
      500: '#9E9E9E',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121',
    },
    
    // Base Colors
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
    
    // Background Colors
    background: {
      light: '#FFFFFF',
      dark: '#2D3748',
      gray: '#F5F5F5',
    },
    
    // Text Colors
    text: {
      primary: '#212121',
      secondary: '#757575',
      disabled: '#BDBDBD',
      inverse: '#FFFFFF',
    },
    
    // Lead Status Colors (from types/lead.ts)
    leadStatus: {
      TARGET: {
        bg: '#FEE2E2',
        text: '#991B1B',
        border: '#FCA5A5',
      },
      HOT: {
        bg: '#FEF3C7',
        text: '#92400E',
        border: '#FCD34D',
      },
      WARM: {
        bg: '#DBEAFE',
        text: '#1E40AF',
        border: '#93C5FD',
      },
      COLD: {
        bg: '#E0E7FF',
        text: '#3730A3',
        border: '#A5B4FC',
      },
      LOST: {
        bg: '#F3F4F6',
        text: '#374151',
        border: '#D1D5DB',
      },
    },
    
    // Lead Type Colors
    leadType: {
      INTERNAL: {
        bg: '#DBEAFE',
        text: '#1E40AF',
        border: '#93C5FD',
      },
      EXTERNAL: {
        bg: '#D1FAE5',
        text: '#065F46',
        border: '#6EE7B7',
      },
    },
  },
  
  // Spacing Scale (in pixels)
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
    '3xl': 64,
    '4xl': 96,
  },
  
  // Border Radius
  borderRadius: {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    '2xl': 24,
    '3xl': 32,
    full: 9999,
  },
  
  // Typography
  typography: {
    fontSizes: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      '2xl': 24,
      '3xl': 30,
      '4xl': 36,
      '5xl': 48,
    },
    fontWeights: {
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
    lineHeights: {
      tight: 1.25,
      normal: 1.5,
      relaxed: 1.75,
      loose: 2,
    },
  },
  
  // Shadows
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    },
    xl: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
  },
  
  // Z-Index Scale
  zIndex: {
    hide: -1,
    base: 0,
    dropdown: 1000,
    sticky: 1100,
    overlay: 1300,
    modal: 1400,
    popover: 1500,
    toast: 1600,
  },
} as const;

export type Theme = typeof theme;

// Helper function to get theme value
export const getThemeValue = <T extends keyof Theme>(
  category: T,
  ...path: string[]
): any => {
  let value: any = theme[category];
  for (const key of path) {
    value = value?.[key];
  }
  return value;
};

/**
 * Flat named exports for backward-compat with src/theme/* shims.
 * Keep the values that existing components already depend on.
 */
export const Spacing = {
  xs:   4,
  sm:   8,
  md:   16,
  lg:   24,
  xl:   32,
  '2xl': 40,
  '3xl': 48,
  '4xl': 64,
} as const;

export const BorderRadius = {
  sm:   4,
  md:   8,
  lg:   12,
  xl:   16,
  full: 9999,
} as const;

export const FontSizes = {
  xs:   12,
  sm:   14,
  base: 16,
  lg:   18,
  xl:   20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const FontWeights = {
  normal:   '400' as const,
  medium:   '500' as const,
  semibold: '600' as const,
  bold:     '700' as const,
};
