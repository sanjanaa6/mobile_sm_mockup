import { config as defaultConfig } from '@gluestack-ui/config';
import { createConfig } from '@gluestack-ui/themed';

/**
 * Gluestack UI Configuration
 * Extends the default config with ServiceMetrik brand colors and custom tokens
 */
export const config = createConfig({
  ...defaultConfig,
  tokens: {
    ...defaultConfig.tokens,
    colors: {
      ...defaultConfig.tokens.colors,
      
      // Primary Brand Colors
      primary0: '#E3F2FD',
      primary50: '#E3F2FD',
      primary100: '#BBDEFB',
      primary200: '#90CAF9',
      primary300: '#64B5F6',
      primary400: '#42A5F5',
      primary500: '#2196F3',
      primary600: '#1E88E5',
      primary700: '#1976D2',
      primary800: '#1565C0',
      primary900: '#0D47A1',
      
      // Secondary/Accent Colors
      secondary0: '#FFF3E0',
      secondary50: '#FFF3E0',
      secondary100: '#FFE0B2',
      secondary200: '#FFCC80',
      secondary300: '#FFB74D',
      secondary400: '#FFA726',
      secondary500: '#FF9800',
      secondary600: '#FB8C00',
      secondary700: '#F57C00',
      secondary800: '#EF6C00',
      secondary900: '#E65100',
      
      // Success
      success0: '#E8F5E9',
      success50: '#E8F5E9',
      success100: '#C8E6C9',
      success500: '#4CAF50',
      success600: '#43A047',
      success700: '#388E3C',
      
      // Error
      error0: '#FFEBEE',
      error50: '#FFEBEE',
      error100: '#FFCDD2',
      error500: '#F44336',
      error600: '#E53935',
      error700: '#D32F2F',
      
      // Warning
      warning0: '#FFF3E0',
      warning50: '#FFF3E0',
      warning100: '#FFE0B2',
      warning500: '#FF9800',
      warning600: '#FB8C00',
      warning700: '#F57C00',
      
      // Info
      info0: '#E3F2FD',
      info50: '#E3F2FD',
      info100: '#BBDEFB',
      info500: '#2196F3',
      info600: '#1E88E5',
      info700: '#1976D2',
      
      // Gray Scale
      gray50: '#FAFAFA',
      gray100: '#F5F5F5',
      gray200: '#EEEEEE',
      gray300: '#E0E0E0',
      gray400: '#BDBDBD',
      gray500: '#9E9E9E',
      gray600: '#757575',
      gray700: '#616161',
      gray800: '#424242',
      gray900: '#212121',
    },
    
    space: {
      ...defaultConfig.tokens.space,
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
      '2xl': 48,
      '3xl': 64,
      '4xl': 96,
    },
    
    radii: {
      ...defaultConfig.tokens.radii,
      none: 0,
      sm: 4,
      md: 8,
      lg: 12,
      xl: 16,
      '2xl': 24,
      '3xl': 32,
      full: 9999,
    },
    
    fontSizes: {
      ...defaultConfig.tokens.fontSizes,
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
      ...defaultConfig.tokens.fontWeights,
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
      extrabold: '800',
    },
  },
});

export type Config = typeof config;
