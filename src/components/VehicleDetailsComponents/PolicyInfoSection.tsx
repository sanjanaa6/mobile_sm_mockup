/**
 * PolicyInfoSection Component
 * Section showing Insurance, FC, and Emission details
 */

import { updateLeadStatus } from '@/features/vehicles/api';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Lead, LeadStatus } from '@/types/vehicle';
import { findLeadBySubmodule, formatDate } from '@/utils/vehicleDetailsUtils';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { DetailModal } from './DetailModal';
import { PolicyInfoCard } from './PolicyInfoCard';

export interface PolicyInfoSectionProps {
  leads: Lead[];
  /** Submodules the SA marked to be created as Confirmed on Submit. */
  pendingConverts?: string[];
  /** Convert on a proposed lead (id null) marks or unmarks it instead of calling the API. */
  onTogglePendingConvert?: (submodule: string) => void;
}

export function PolicyInfoSection({
  leads,
  pendingConverts = [],
  onTogglePendingConvert,
}: PolicyInfoSectionProps) {
  const { colors } = useAppTheme();
  const [localLeads, setLocalLeads] = useState<Lead[]>(leads);
  const [convertingLeadId, setConvertingLeadId] = useState<number | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalData, setModalData] = useState<Record<string, any> | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setLocalLeads(leads);
  }, [leads]);

  const insuranceLead = findLeadBySubmodule(localLeads, 'Insurance');
  const fcLead = findLeadBySubmodule(localLeads, 'FC');
  const emissionLead = findLeadBySubmodule(localLeads, 'Emission');

  const hasRecommended =
    insuranceLead?.display_badge === 'recommended' ||
    fcLead?.display_badge === 'recommended' ||
    emissionLead?.display_badge === 'recommended';

  const handleCardPress = (title: string, data: Record<string, any> | null | undefined) => {
    if (!data) return;
    setModalTitle(title);
    setModalData(data);
    setModalVisible(true);
  };

  const isPending = (lead?: Lead) =>
    !!lead && lead.id === null && pendingConverts.includes(lead.submodule);

  const onConvertPress = (lead: Lead, leadType: string) => {
    if (lead.id === null) {
      // Not created yet: Submit will create it as Confirmed.
      onTogglePendingConvert?.(lead.submodule);
      return;
    }
    handleConvertLead(lead.id, leadType);
  };

  const handleConvertLead = async (leadId: number, leadType: string) => {
    Alert.alert(
      'Confirm Lead',
      `Confirm ${leadType} lead?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Convert',
          style: 'default',
          onPress: async () => {
            setConvertingLeadId(leadId);

            try {
              const response = await updateLeadStatus(leadId, 'Confirmed');

              if (response.success && response.data) {
                setLocalLeads((prev) =>
                  prev.map((lead) =>
                    lead.id === leadId
                      ? {
                          ...lead,
                          lead_status: response.data.lead_status as LeadStatus,
                          display_badge: 'confirmed' as const,
                        }
                      : lead,
                  ),
                );

                Alert.alert('Success', 'Lead converted successfully');
              } else {
                Alert.alert(
                  'Error',
                  response.message || 'Failed to convert lead',
                );
              }
            } catch (error) {
              console.error('Error converting lead:', error);
              Alert.alert(
                'Error',
                error instanceof Error
                  ? error.message
                  : 'Failed to convert lead. Please try again.',
              );
            } finally {
              setConvertingLeadId(null);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.section, { backgroundColor: colors.background.primary }]}>
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
      >
        <View style={styles.headerLeft}>
          <Ionicons name="shield-checkmark" size={20} color={colors.text.primary} />
          <Text style={[styles.title, { color: colors.text.primary }]}>Policy Information</Text>
          {convertingLeadId && (
            <ActivityIndicator
              size="small"
              color={colors.brand.primary}
              style={styles.loadingIndicator}
            />
          )}
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={hasRecommended ? colors.semantic.success : colors.misc.disabled}
            style={styles.statusIcon}
          />
        </View>
        <Ionicons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={colors.text.primary}
        />
      </Pressable>

      {isExpanded && (
        <View style={styles.expandedContent}>
          <PolicyInfoCard
            title="Insurance"
            date={
              insuranceLead?.insurance
                ? `3rd party: ${formatDate(insuranceLead.insurance.third_party_expiry_date)}`
                : 'N/A'
            }
            icon="shield-checkmark"
            leadStatus={insuranceLead?.lead_status}
            displayBadge={insuranceLead?.display_badge}
            onConvert={
              insuranceLead
                ? () => onConvertPress(insuranceLead, 'Insurance')
                : undefined
            }
            isConverting={insuranceLead?.id != null && convertingLeadId === insuranceLead.id}
            isPendingConvert={isPending(insuranceLead)}
            onPress={
              insuranceLead?.insurance
                ? () =>
                    handleCardPress(
                      'Insurance Details',
                      insuranceLead.insurance,
                    )
                : undefined
            }
            detailData={insuranceLead?.insurance || null}
          />

          <PolicyInfoCard
            title="FC Details"
            date={fcLead?.fc ? formatDate(fcLead.fc.expiry_date) : 'N/A'}
            icon="document-text"
            leadStatus={fcLead?.lead_status}
            displayBadge={fcLead?.display_badge}
            onConvert={
              fcLead ? () => onConvertPress(fcLead, 'FC') : undefined
            }
            isConverting={fcLead?.id != null && convertingLeadId === fcLead.id}
            isPendingConvert={isPending(fcLead)}
            onPress={
              fcLead?.fc
                ? () => handleCardPress('FC Details', fcLead.fc)
                : undefined
            }
            detailData={fcLead?.fc || null}
          />

          <PolicyInfoCard
            title="Emission"
            date={
              emissionLead?.emission
                ? formatDate(emissionLead.emission.expiry_date)
                : 'N/A'
            }
            icon="cloud"
            leadStatus={emissionLead?.lead_status}
            displayBadge={emissionLead?.display_badge}
            onConvert={
              emissionLead
                ? () => onConvertPress(emissionLead, 'Emission')
                : undefined
            }
            isConverting={emissionLead?.id != null && convertingLeadId === emissionLead.id}
            isPendingConvert={isPending(emissionLead)}
            onPress={
              emissionLead?.emission
                ? () =>
                    handleCardPress('Emission Details', emissionLead.emission)
                : undefined
            }
            detailData={emissionLead?.emission || null}
          />
        </View>
      )}

      <DetailModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={modalTitle}
        data={modalData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expandedContent: {
    marginTop: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: Spacing.sm,
  },
  loadingIndicator: {
    marginLeft: Spacing.sm,
  },
  statusIcon: {
    marginLeft: 6,
  },
});
