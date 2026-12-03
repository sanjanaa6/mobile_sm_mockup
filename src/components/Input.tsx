import {
  Input as GluestackInput,
  InputField,
  InputSlot,
} from '@gluestack-ui/themed';
import React from 'react';
import { TextInputProps } from 'react-native';

export interface InputProps extends TextInputProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'outline' | 'underlined' | 'rounded';
  isDisabled?: boolean;
  isInvalid?: boolean;
  isReadOnly?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function Input({
  size = 'md',
  variant = 'outline',
  isDisabled = false,
  isInvalid = false,
  isReadOnly = false,
  leftIcon,
  rightIcon,
  ...props
}: InputProps) {
  return (
    <GluestackInput
      variant={variant}
      size={size}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      isReadOnly={isReadOnly}
    >
      {leftIcon && <InputSlot pl="$3">{leftIcon}</InputSlot>}
      <InputField {...props} />
      {rightIcon && <InputSlot pr="$3">{rightIcon}</InputSlot>}
    </GluestackInput>
  );
}
