import {
    ButtonSpinner,
    ButtonText,
    Button as GluestackButton,
} from '@gluestack-ui/themed';
import React from 'react';
import { TouchableOpacityProps } from 'react-native';

export interface ButtonProps extends Omit<TouchableOpacityProps, 'children'> {
  variant?: 'solid' | 'outline' | 'link';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
  isDisabled?: boolean;
  children: string;
  onPress?: () => void;
}

export function Button({
  variant = 'solid',
  size = 'md',
  isLoading = false,
  isDisabled = false,
  children,
  onPress,
  ...props
}: ButtonProps) {
  return (
    <GluestackButton
      variant={variant}
      size={size}
      isDisabled={isDisabled || isLoading}
      onPress={onPress}
      {...props}
    >
      {isLoading && <ButtonSpinner mr="$1" />}
      <ButtonText>{children}</ButtonText>
    </GluestackButton>
  );
}
