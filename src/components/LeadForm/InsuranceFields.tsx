/**
 * InsuranceFields Component
 * Insurance-specific form fields
 */

import { BorderRadius, Spacing } from '@/theme';
import { LeadFormData } from '@/types/lead';
import { Input, InputField } from '@gluestack-ui/themed';
import { useAppTheme } from '@/styles';
import React, { useMemo } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

interface InsuranceFieldsProps {
  formData: LeadFormData;
  onChange: (field: keyof LeadFormData, value: any) => void;
}


export function InsuranceFields({ formData, onChange }: InsuranceFieldsProps) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Insurance Details</Text>

      {/* Insurance Provider */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Insurance Provider</Text>
        <Input style={styles.input} variant="outline" size="md">
          <InputField
            placeholder="e.g., ICICI Lombard"
            placeholderTextColor={colors.text.tertiary}
            value={formData.insuranceProvider || ''}
            onChangeText={(text) => onChange('insuranceProvider', text)}
            style={styles.inputField}
          />
        </Input>
      </View>

      {/* First Party Expiry */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          First Party Expiry <Text style={styles.required}>*</Text>
        </Text>
        <Input style={styles.input} variant="outline" size="md">
          <InputField
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.text.tertiary}
            value={formData.firstPartyExpiryDate || ''}
            onChangeText={(text) => onChange('firstPartyExpiryDate', text)}
            style={styles.inputField}
          />
        </Input>
      </View>

      {/* Third Party Expiry */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Third Party Expiry</Text>
        <Input style={styles.input} variant="outline" size="md">
          <InputField
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.text.tertiary}
            value={formData.thirdPartyExpiryDate || ''}
            onChangeText={(text) => onChange('thirdPartyExpiryDate', text)}
            style={styles.inputField}
          />
        </Input>
      </View>

      {/* Insurance Protect Toggle */}
      <View style={styles.toggleContainer}>
        <Text style={styles.label}>Insurance Protect</Text>
        <View style={styles.toggleRow}>
          <Switch
            value={formData.insuranceProtect || false}
            onValueChange={(value) => onChange('insuranceProtect', value)}
            trackColor={{ false: colors.border.default, true: colors.semantic.success }}
            thumbColor='#FFFFFF'
          />
          <Text style={styles.toggleText}>
            {formData.insuranceProtect ? 'Enabled' : 'Disabled'}
          </Text>
        </View>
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
  input: {
    borderRadius: BorderRadius.md,
    borderColor: colors.border.default,
  },
  inputField: {
    color: colors.text.primary,
    fontSize: 15,
  },
  toggleContainer: {
    marginBottom: Spacing.md,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  toggleText: {
    marginLeft: Spacing.sm,
    fontSize: 14,
    color: colors.text.primary,
  },
  });
}
