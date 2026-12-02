import { Spinner } from '@gluestack-ui/themed';
import React from 'react';
import { ViewStyle } from 'react-native';

export interface LoaderProps {
  size?: 'small' | 'large';
  color?: string;
  style?: ViewStyle;
}

export function Loader({ size = 'large', color, style }: LoaderProps) {
  return <Spinner size={size} color={color} style={style} />;
}
