/**
 * ExpiryDateFields Component
 * Reusable expiry date field for FC, Emission, Extended Warranty
 */

import { useAppTheme } from '@/styles';
import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Input, InputField } from '@gluestack-ui/themed';
import { BorderRadius, Spacing } from '@/theme';
import { LeadFormData } from '@/types/lead';

interface ExpiryDateFieldsProps {
  formData: LeadFormData;
  onChange: (field: keyof LeadFormData, value: any) => void;
  label?: string;
}


export function ExpiryDateFields({
  formData,
  onChange,
  label = 'Expiry Date',
}: ExpiryDateFieldsProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label} <Text style={styles.required}>*</Text>
      </Text>
      <Input style={styles.input} variant="outline" size="md">
        <InputField
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.text.tertiary}
          value={formData.expiryDate || ''}
          onChangeText={(text) => onChange('expiryDate', text)}
          style={styles.inputField}
          keyboardType="numeric"
        />
      </Input>
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
  container: {
    marginTop: Spacing.md,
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
