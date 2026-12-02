import React from 'react';
import {
  Button as GluestackButton,
  ButtonText,
  ButtonSpinner,
  ButtonIcon,
} from '@gluestack-ui/themed';
import * as Haptics from 'expo-haptics';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'solid' | 'outline' | 'link';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  isDisabled?: boolean;
  leftIcon?: React.ReactElement;
  rightIcon?: React.ReactElement;
  colorScheme?: 'primary' | 'secondary' | 'success' | 'error' | 'warning';
  hapticFeedback?: boolean;
  fullWidth?: boolean;
}

/**
 * Standardized Button component using Gluestack UI
 * 
 * @example
 * <Button 
 *   title="Login" 
 *   onPress={handleLogin}
 *   variant="solid"
 *   colorScheme="primary"
 *   isLoading={isLoading}
 * />
 */
export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'solid',
  size = 'md',
  isLoading = false,
  isDisabled = false,
  leftIcon,
  rightIcon,
  colorScheme = 'primary',
  hapticFeedback = true,
  fullWidth = false,
}) => {
  const handlePress = () => {
    if (hapticFeedback) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress();
  };

  return (
    <GluestackButton
      size={size}
      variant={variant}
      action={colorScheme === 'primary' || colorScheme === 'secondary' ? colorScheme : 'primary'}
      isDisabled={isDisabled || isLoading}
      onPress={handlePress}
      w={fullWidth ? '$full' : undefined}
    >
      {isLoading ? (
        <ButtonSpinner mr="$1" />
      ) : leftIcon ? (
        <ButtonIcon as={leftIcon} />
      ) : null}
      <ButtonText>{isLoading ? 'Loading...' : title}</ButtonText>
      {rightIcon && !isLoading && <ButtonIcon as={rightIcon} />}
    </GluestackButton>
  );
};
