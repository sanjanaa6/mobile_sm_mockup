/**
 * BatteryFields Component
 * Battery-specific form fields
 */

import { BorderRadius, Spacing } from '@/theme';
import { BATTERY_HEALTH_OPTIONS, LeadFormData } from '@/types/lead';
import { Input, InputField } from '@gluestack-ui/themed';
import { useAppTheme } from '@/styles';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface BatteryFieldsProps {
  formData: LeadFormData;
  onChange: (field: keyof LeadFormData, value: any) => void;
}


export function BatteryFields({ formData, onChange }: BatteryFieldsProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Battery Details</Text>

      {/* Battery Health Status */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Health Status <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.optionsContainer}>
          {BATTERY_HEALTH_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.optionButton,
                formData.batteryHealth === option && styles.optionButtonActive,
              ]}
              onPress={() => onChange('batteryHealth', option)}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.batteryHealth === option && styles.optionTextActive,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Battery Voltage */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Voltage</Text>
        <Input style={styles.input} variant="outline" size="md">
          <InputField
            placeholder="e.g., 12.6V"
            placeholderTextColor={colors.text.tertiary}
            value={formData.batteryVoltage || ''}
            onChangeText={(text) => onChange('batteryVoltage', text)}
            style={styles.inputField}
          />
        </Input>
      </View>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
  container: {
    marginTop: Spacing.md,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
  },
  fieldContainer: {
    marginBottom: Spacing.md,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: Spacing.xs,
  },
  required: {
    color: colors.semantic.error,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  optionButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.background.card,
  },
  optionButtonActive: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  optionText: {
    fontSize: 14,
    color: colors.text.primary,
  },
  optionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  input: {
    borderRadius: BorderRadius.md,
    borderColor: colors.border.default,
  },
  inputField: {
    color: colors.text.primary,
    fontSize: 15,
  },
  });
}
