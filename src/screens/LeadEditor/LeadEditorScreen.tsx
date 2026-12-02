/**
 * LeadEditorScreen Component
 * Main screen for creating or editing leads
 */

import { Button } from '@/components/Button';
import { LeadForm } from '@/components/LeadForm';
import { useLeadForm } from '@/hooks/useLeadForm';
import {
    createLead,
    updateLead,
    uploadDentImages,
} from '@/services/leadApi';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Lead, Module, Submodule } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import { classifyError } from '@shared/utils/errorHandler';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function LeadEditorScreen() {
  const { colors } = useAppTheme();
  const params = useLocalSearchParams();
  const router = useRouter();

  // Parse route params
  const mode = (params.mode as 'create' | 'edit') || 'create';
  const vehicleId = parseInt(params.vehicleId as string, 10);
  const registrationNumber = (params.registrationNumber as string) || '';
  const module = (params.module as Module) || 'ClickPolicy';
  const submodule = (params.submodule as Submodule) || 'Insurance';
  const existingLeadId = params.existingLeadId
    ? parseInt(params.existingLeadId as string, 10)
    : undefined;
  const existingLeadData = params.existingLeadData
    ? (JSON.parse(params.existingLeadData as string) as Lead)
    : undefined;

  const {
    formData,
    updateField,
    errors,
    setErrors,
    isSubmitting,
    setIsSubmitting,
    validateForm,
    prepareCreatePayload,
    prepareUpdatePayload,
    leadType,
  } = useLeadForm({
    mode,
    module,
    submodule,
    existingLead: existingLeadData,
    registrationNumber,
  });

  const handleSubmit = async () => {
    // Validate form
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      Alert.alert(
        'Validation Error',
        validationErrors.map((e) => `• ${e.message}`).join('\n')
      );
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === 'create') {
        // Create new lead
        const payload = prepareCreatePayload();
        const response = await createLead(payload);

        if (response.success && response.data.total_created > 0) {
          // Upload dent images if any
          if (submodule === 'Dent' && formData.dentImages && formData.dentImages.length > 0) {
            const leadId = response.data.created_leads[0].id;
            const imagesToUpload = formData.dentImages
              .filter((img) => img.localUri)
              .map((img) => ({
                uri: img.localUri!,
                direction: img.direction,
                hasDamage: img.hasDamage,
              }));

            if (imagesToUpload.length > 0) {
              await uploadDentImages(leadId, imagesToUpload);
            }
          }

          Alert.alert('Success', 'Lead created successfully!', [
            {
              text: 'OK',
              onPress: () => {
                router.back();
              },
            },
          ]);
        } else if (response.data.total_failed > 0) {
          const failReason = response.data.failed_leads[0]?.reason || 'Unknown error';
          Alert.alert('Error', `Failed to create lead: ${failReason}`);
        }
      } else if (mode === 'edit' && existingLeadId) {
        // Update existing lead
        const payload = prepareUpdatePayload();
        await updateLead(existingLeadId, payload);

        Alert.alert('Success', 'Lead updated successfully!', [
          {
            text: 'OK',
            onPress: () => {
              router.back();
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Submit error:', error);
      Alert.alert('Error', classifyError(error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Discard Changes?',
      'Are you sure you want to discard your changes?',
      [
        { text: 'Keep Editing', style: 'cancel' },
        {
          text: 'Discard',
          style: 'destructive',
          onPress: () => router.back(),
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Header */}
      <SafeAreaView style={[styles.headerSafeArea, { backgroundColor: colors.header.background }]} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background }]}>
          <Ionicons name="create" size={24} color={colors.header.icon} />
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>
            {mode === 'create' ? 'Create Lead' : 'Edit Lead'}
          </Text>
          <View style={styles.placeholder} />
        </View>
      </SafeAreaView>

      {/* Form Content */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <LeadForm
          formData={formData}
          onChange={updateField}
          leadType={leadType}
        />
      </KeyboardAvoidingView>

      {/* Bottom Action Buttons */}
      <View style={[styles.bottomContainer, { backgroundColor: colors.background.card, borderTopColor: colors.border.default }]}>
        <Button
          onPress={handleSubmit}
          isLoading={isSubmitting}
          isDisabled={isSubmitting}
          size="lg"
          style={[styles.saveButton, { backgroundColor: colors.brand.primary }]}
        >
          {mode === 'create' ? 'CREATE LEAD' : 'UPDATE LEAD'}
        </Button>
        <Button
          onPress={handleCancel}
          variant="outline"
          size="lg"
          style={[styles.cancelButton, { borderColor: colors.border.default }]}
          isDisabled={isSubmitting}
        >
          CANCEL
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSafeArea: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    height: 56,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 24,
  },
  keyboardView: {
    flex: 1,
  },
  bottomContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    gap: Spacing.sm,
  },
  saveButton: {
    height: 48,
    borderRadius: BorderRadius.lg,
  },
  cancelButton: {
    height: 48,
    borderRadius: BorderRadius.lg,
  },
});
