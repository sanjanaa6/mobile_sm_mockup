/**
 * LeadTypeSelector Component
 * Modal for selecting lead type
 */

import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { LEAD_TYPES, LeadTypeOption } from '@/types/lead';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from 'react-native';

interface LeadTypeSelectorProps {
  isVisible: boolean;
  onClose: () => void;
  onSelect: (type: LeadTypeOption) => void;
}

export function LeadTypeSelector({
  isVisible,
  onClose,
  onSelect,
}: LeadTypeSelectorProps) {
  const { colors } = useAppTheme();
  const handleSelect = (type: LeadTypeOption) => {
    onSelect(type);
    onClose();
  };

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, { backgroundColor: colors.background.overlay }]}>
          <TouchableWithoutFeedback>
            <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
              {/* Header */}
              <View style={[styles.header, { borderBottomColor: colors.border.default }]}>
                <Text style={[styles.title, { color: colors.text.primary }]}>Select Lead Type</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={colors.text.primary} />
                </TouchableOpacity>
              </View>

              {/* Lead Types List */}
              <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
              >
                {LEAD_TYPES.map((type, index) => (
                  <TouchableOpacity
                    key={`${type.module}-${type.submodule}`}
                    style={[
                      styles.leadTypeItem,
                      { backgroundColor: colors.background.card },
                      index < LEAD_TYPES.length - 1 && [styles.leadTypeItemBorder, { borderBottomColor: colors.border.default }],
                    ]}
                    onPress={() => handleSelect(type)}
                  >
                    <View
                      style={[
                        styles.iconContainer,
                        { backgroundColor: type.color },
                      ]}
                    >
                      <Ionicons name={type.icon as any} size={20} color="#FFFFFF" />
                    </View>
                    <View style={styles.infoContainer}>
                      <Text style={[styles.leadTypeLabel, { color: colors.text.primary }]}>
                        {type.label}
                      </Text>
                      <Text style={[styles.leadTypeDescription, { color: colors.text.tertiary }]}>
                        {type.description}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color={colors.text.secondary}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  container: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: Spacing.xs,
  },
  scrollView: {
    maxHeight: 500,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  leadTypeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  leadTypeItemBorder: {
    borderBottomWidth: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  leadTypeLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  leadTypeDescription: {
    fontSize: 13,
    marginTop: 2,
  },
});
