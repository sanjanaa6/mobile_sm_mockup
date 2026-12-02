/**
 * TyreFields Component
 * Tyre-specific form fields
 */

import { BorderRadius, Spacing } from '@/theme';
import { LeadFormData, TYRE_CONDITION_OPTIONS } from '@/types/lead';
import { Input, InputField } from '@gluestack-ui/themed';
import { useAppTheme } from '@/styles';
import React, { useMemo } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface TyreFieldsProps {
  formData: LeadFormData;
  onChange: (field: keyof LeadFormData, value: any) => void;
}


export function TyreFields({ formData, onChange }: TyreFieldsProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Tyre Details</Text>

      {/* Tyre Condition */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Condition <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.optionsContainer}>
          {TYRE_CONDITION_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.optionButton,
                formData.tyreCondition === option && styles.optionButtonActive,
              ]}
              onPress={() => onChange('tyreCondition', option)}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.tyreCondition === option && styles.optionTextActive,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Tyre Brand */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Brand</Text>
        <Input style={styles.input} variant="outline" size="md">
          <InputField
            placeholder="e.g., Michelin"
            placeholderTextColor={colors.text.tertiary}
            value={formData.tyreBrand || ''}
            onChangeText={(text) => onChange('tyreBrand', text)}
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
