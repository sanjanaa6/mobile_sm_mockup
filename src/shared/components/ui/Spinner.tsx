import React from 'react';
import { Spinner as GluestackSpinner } from '@gluestack-ui/themed';

export interface SpinnerProps {
  size?: 'small' | 'large';
  color?: string;
}

/**
 * Standardized Spinner component using Gluestack UI
 * 
 * @example
 * <Spinner size="large" />
 */
export const Spinner: React.FC<SpinnerProps> = ({
  size = 'small',
  color,
}) => {
  return <GluestackSpinner size={size} color={color} />;
};
