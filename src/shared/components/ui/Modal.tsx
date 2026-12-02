import React from 'react';
import {
  Modal as GluestackModal,
  ModalBackdrop,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  ModalFooter,
  Heading,
  Icon,
  CloseIcon,
} from '@gluestack-ui/themed';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'full';
  showCloseButton?: boolean;
}

/**
 * Standardized Modal component using Gluestack UI
 * 
 * @example
 * <Modal 
 *   isOpen={isOpen} 
 *   onClose={handleClose}
 *   title="Confirm Action"
 *   footer={<Button title="Confirm" onPress={handleConfirm} />}
 * >
 *   <Text>Are you sure?</Text>
 * </Modal>
 */
export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
}) => {
  return (
    <GluestackModal isOpen={isOpen} onClose={onClose} size={size}>
      <ModalBackdrop />
      <ModalContent>
        {title && (
          <ModalHeader>
            <Heading size="lg">{title}</Heading>
            {showCloseButton && (
              <ModalCloseButton>
                <Icon as={CloseIcon} />
              </ModalCloseButton>
            )}
          </ModalHeader>
        )}
        
        <ModalBody>{children}</ModalBody>
        
        {footer && <ModalFooter>{footer}</ModalFooter>}
      </ModalContent>
    </GluestackModal>
  );
};
