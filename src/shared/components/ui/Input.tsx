import React from 'react';
import {
  Input as GluestackInput,
  InputField,
  InputSlot,
  InputIcon,
  FormControl,
  FormControlLabel,
  FormControlLabelText,
  FormControlError,
  FormControlErrorText,
  FormControlHelper,
  FormControlHelperText,
} from '@gluestack-ui/themed';
import { KeyboardTypeOptions } from 'react-native';

export interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  helper?: string;
  type?: 'text' | 'password';
  leftIcon?: React.ReactElement;
  rightIcon?: React.ReactElement;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  multiline?: boolean;
  numberOfLines?: number;
  isDisabled?: boolean;
  isRequired?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  autoComplete?: 'off' | 'name' | 'email' | 'password' | 'tel' | 'street-address' | 'postal-code' | 'cc-number';
}

/**
 * Standardized Input component using Gluestack UI
 * 
 * @example
 * <Input
 *   label="Email"
 *   placeholder="Enter your email"
 *   value={email}
 *   onChangeText={setEmail}
 *   error={errors.email}
 *   keyboardType="email-address"
 * />
 */
export const Input: React.FC<InputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  helper,
  type = 'text',
  leftIcon,
  rightIcon,
  keyboardType = 'default',
  maxLength,
  multiline = false,
  numberOfLines = 1,
  isDisabled = false,
  isRequired = false,
  autoCapitalize = 'none',
  autoComplete,
}) => {
  return (
    <FormControl isInvalid={!!error} isDisabled={isDisabled} isRequired={isRequired}>
      {label && (
        <FormControlLabel>
          <FormControlLabelText>{label}</FormControlLabelText>
        </FormControlLabel>
      )}
      
      <GluestackInput>
        {leftIcon && <InputSlot pl="$3">{leftIcon}</InputSlot>}
        
        <InputField
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={type === 'password'}
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          numberOfLines={numberOfLines}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
        />
        
        {rightIcon && <InputSlot pr="$3">{rightIcon}</InputSlot>}
      </GluestackInput>
      
      {error && (
        <FormControlError>
          <FormControlErrorText>{error}</FormControlErrorText>
        </FormControlError>
      )}
      
      {helper && !error && (
        <FormControlHelper>
          <FormControlHelperText>{helper}</FormControlHelperText>
        </FormControlHelper>
      )}
    </FormControl>
  );
};
