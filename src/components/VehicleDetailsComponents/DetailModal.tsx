/**
 * DetailModal Component
 * Modal to display detailed information from API responses
 */

import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const EXCLUDED_FIELDS = ['id', 'createdAt', 'updatedAt', 'createdBy', 'updatedBy'];

interface DetailModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  data: Record<string, any> | null | undefined;
}

function formatFieldName(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatFieldValue(value: any): string {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
  }
  return String(value);
}

export function DetailModal({ visible, onClose, title, data }: DetailModalProps) {
  const { colors } = useAppTheme();
  if (!data) return null;

  const entries = Object.entries(data).filter(
    ([key]) => !EXCLUDED_FIELDS.includes(key)
  );

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.overlay, { backgroundColor: colors.background.overlay }]}>
        <View style={[styles.container, { backgroundColor: colors.background.card }]}>
          <View style={[styles.header, { borderBottomColor: colors.border.default }]}>
            <Text style={[styles.title, { color: colors.text.primary }]}>{title}</Text>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </Pressable>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {entries.map(([key, value]) => (
              <View key={key} style={[styles.fieldRow, { borderBottomColor: colors.border.default }]}>
                <Text style={[styles.fieldLabel, { color: colors.text.tertiary }]}>{formatFieldName(key)}</Text>
                <Text style={[styles.fieldValue, { color: colors.text.primary }]}>{formatFieldValue(value)}</Text>
              </View>
            ))}
            {entries.length === 0 && (
              <Text style={[styles.noDataText, { color: colors.text.tertiary }]}>No additional details available</Text>
            )}
          </ScrollView>

          <Pressable style={[styles.closeButtonBottom, { backgroundColor: colors.brand.primary }]} onPress={onClose}>
            <Text style={[styles.closeButtonBottomText, { color: colors.text.inverse }]}>Close</Text>
          </Pressable>
        </View>
      </View>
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
    paddingBottom: Spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
  },
  closeButton: {
    padding: Spacing.xs,
  },
  content: {
    padding: Spacing.lg,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  fieldValue: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  noDataText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: Spacing.xl,
  },
  closeButtonBottom: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
  },
  closeButtonBottomText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
