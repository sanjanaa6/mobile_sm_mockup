import React from 'react';
import { Badge as GluestackBadge, BadgeText, BadgeIcon } from '@gluestack-ui/themed';
import { theme } from '@shared/config/theme';

export interface BadgeProps {
  text: string;
  variant?: 'solid' | 'outline' | 'subtle';
  colorScheme?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info' | 'gray';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactElement;
  rightIcon?: React.ReactElement;
}

/**
 * Standardized Badge component using Gluestack UI
 * 
 * @example
 * <Badge text="New" colorScheme="success" variant="solid" />
 */
export const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'subtle',
  colorScheme = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
}) => {
  return (
    <GluestackBadge
      size={size}
      variant={variant === 'subtle' ? 'solid' : variant}
      action={
        colorScheme === 'success' || 
        colorScheme === 'error' || 
        colorScheme === 'warning' || 
        colorScheme === 'info' || 
        colorScheme === 'gray' 
          ? colorScheme === 'gray' ? 'muted' : colorScheme
          : 'info'
      }
      borderRadius="$md"
    >
      {leftIcon && <BadgeIcon as={leftIcon} mr="$1" />}
      <BadgeText>{text}</BadgeText>
      {rightIcon && <BadgeIcon as={rightIcon} ml="$1" />}
    </GluestackBadge>
  );
};

/**
 * Specialized badge for Lead Status
 */
export interface LeadStatusBadgeProps {
  status: 'TARGET' | 'HOT' | 'WARM' | 'COLD' | 'LOST';
  size?: 'sm' | 'md' | 'lg';
}

export const LeadStatusBadge: React.FC<LeadStatusBadgeProps> = ({ status, size = 'md' }) => {
  const statusConfig = {
    TARGET: { text: 'Target', colorScheme: 'error' as const },
    HOT: { text: 'Hot', colorScheme: 'warning' as const },
    WARM: { text: 'Warm', colorScheme: 'info' as const },
    COLD: { text: 'Cold', colorScheme: 'primary' as const },
    LOST: { text: 'Lost', colorScheme: 'gray' as const },
  };

  const config = statusConfig[status];

  return <Badge text={config.text} colorScheme={config.colorScheme} size={size} variant="subtle" />;
};

/**
 * Specialized badge for Lead Type
 */
export interface LeadTypeBadgeProps {
  type: 'INTERNAL' | 'EXTERNAL';
  size?: 'sm' | 'md' | 'lg';
}

export const LeadTypeBadge: React.FC<LeadTypeBadgeProps> = ({ type, size = 'md' }) => {
  const typeConfig = {
    INTERNAL: { text: 'Internal', colorScheme: 'info' as const },
    EXTERNAL: { text: 'External', colorScheme: 'success' as const },
  };

  const config = typeConfig[type];

  return <Badge text={config.text} colorScheme={config.colorScheme} size={size} variant="subtle" />;
};
