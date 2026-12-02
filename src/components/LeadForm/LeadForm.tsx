/**
 * LeadForm Component
 * Main lead form wrapper with common and module-specific fields
 */

import { BorderRadius, Spacing } from '@/theme';
import { LEAD_STATUS_OPTIONS, LeadFormData, LeadTypeOption } from '@/types/lead';
import { Ionicons } from '@expo/vector-icons';
import { Input, InputField } from '@gluestack-ui/themed';
import { useAppTheme } from '@/styles';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BatteryFields } from './BatteryFields';
import { DentFields } from './DentFields';
import { ExpiryDateFields } from './ExpiryDateFields';
import { InsuranceFields } from './InsuranceFields';
import { TyreFields } from './TyreFields';
import { useTabletContentStyle } from '@/hooks/useResponsive';

interface LeadFormProps {
  formData: LeadFormData;
  onChange: (field: keyof LeadFormData, value: any) => void;
  leadType: LeadTypeOption | undefined;
}


export function LeadForm({ formData, onChange, leadType }: LeadFormProps) {
  const tabletContentStyle = useTabletContentStyle();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const renderModuleFields = () => {
    switch (formData.submodule) {
      case 'Insurance':
        return <InsuranceFields formData={formData} onChange={onChange} />;

      case 'FC':
        return <ExpiryDateFields formData={formData} onChange={onChange} label="FC Expiry Date" />;

      case 'Emission':
        return <ExpiryDateFields formData={formData} onChange={onChange} label="Emission Expiry Date" />;

      case 'ExtendedWarranty':
        return <ExpiryDateFields formData={formData} onChange={onChange} label="Warranty Expiry Date" />;

      case 'Battery':
        return <BatteryFields formData={formData} onChange={onChange} />;

      case 'Tyre':
        return <TyreFields formData={formData} onChange={onChange} />;

      case 'Dent':
        return <DentFields formData={formData} onChange={onChange} />;

      default:
        return null;
    }
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[styles.scrollContent, tabletContentStyle]}
      showsVerticalScrollIndicator={false}
    >
      {/* Lead Type Info Card */}
      <View style={styles.typeCard}>
        <View style={[styles.typeIconContainer, { backgroundColor: leadType?.color || colors.brand.primary }]}>
          <Ionicons name={leadType?.icon as any || 'create'} size={24} color='#FFFFFF' />
        </View>
        <View style={styles.typeInfo}>
          <Text style={styles.typeLabel}>{leadType?.label || 'Lead'}</Text>
          <Text style={styles.typeModule}>{leadType?.module || 'ClickPolicy'}</Text>
        </View>
      </View>

      {/* Lead Status */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Lead Status <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.statusContainer}>
          {LEAD_STATUS_OPTIONS.map((status) => (
            <TouchableOpacity
              key={status.value}
              style={[
                styles.statusButton,
                formData.leadStatus === status.value && {
                  backgroundColor: status.color,
                  borderColor: status.color,
                },
              ]}
              onPress={() => onChange('leadStatus', status.value)}
            >
              <Text
                style={[
                  styles.statusText,
                  formData.leadStatus === status.value && styles.statusTextActive,
                ]}
              >
                {status.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Lead Notes */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Notes</Text>
        <Input style={styles.notesInput} variant="outline" size="md">
          <InputField
            placeholder="Enter lead notes..."
            placeholderTextColor={colors.text.tertiary}
            value={formData.leadNotes || ''}
            onChangeText={(text) => onChange('leadNotes', text)}
            style={styles.notesInputField}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </Input>
      </View>

      {/* Module-Specific Fields */}
      {renderModuleFields()}

      {/* Bottom spacing */}
      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors']) {
  return StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
  typeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  typeInfo: {
    marginLeft: Spacing.md,
  },
  typeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
  },
  typeModule: {
    fontSize: 13,
    color: colors.text.tertiary,
    marginTop: 2,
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
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statusButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.background.card,
  },
  statusText: {
    fontSize: 14,
    color: colors.text.primary,
    fontWeight: '500',
  },
  statusTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  notesInput: {
    borderRadius: BorderRadius.md,
    borderColor: colors.border.default,
    minHeight: 100,
  },
  notesInputField: {
    color: colors.text.primary,
    fontSize: 15,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  bottomSpacing: {
    height: 100,
  },
  });
}
