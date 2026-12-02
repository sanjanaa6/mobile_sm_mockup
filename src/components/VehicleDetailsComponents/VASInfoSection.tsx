/**
 * VASInfoSection Component
 * Section showing Extended Warranty, Battery, and Tyre details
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
import { VASInfoCard } from './VASInfoCard';

export interface VASInfoSectionProps {
  leads: Lead[];
  /** Submodules the SA marked to be created as Confirmed on Submit. */
  pendingConverts?: string[];
  /** Convert on a proposed lead (id null) marks or unmarks it instead of calling the API. */
  onTogglePendingConvert?: (submodule: string) => void;
}

export function VASInfoSection({
  leads,
  pendingConverts = [],
  onTogglePendingConvert,
}: VASInfoSectionProps) {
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

  const warrantyLead = findLeadBySubmodule(localLeads, 'Extended Warranty');
  const batteryLead = findLeadBySubmodule(localLeads, 'Battery');
  const tyreLead = findLeadBySubmodule(localLeads, 'Tyre');

  const hasRecommended =
    warrantyLead?.display_badge === 'recommended' ||
    batteryLead?.display_badge === 'recommended' ||
    tyreLead?.display_badge === 'recommended';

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
                setLocalLeads(prev => 
                  prev.map(lead => 
                    lead.id === leadId 
                      ? { ...lead, lead_status: response.data.lead_status as LeadStatus, display_badge: 'confirmed' as const }
                      : lead
                  )
                );
                
                Alert.alert('Success', 'Lead converted successfully');
              } else {
                Alert.alert('Error', response.message || 'Failed to convert lead');
              }
            } catch (error) {
              console.error('Error converting lead:', error);
              Alert.alert(
                'Error',
                error instanceof Error ? error.message : 'Failed to convert lead. Please try again.'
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
          <Ionicons name="construct" size={20} color={colors.text.primary} />
          <Text style={[styles.title, { color: colors.text.primary }]}>VAS Information</Text>
          {convertingLeadId && (
            <ActivityIndicator size="small" color={colors.brand.primary} style={styles.loadingIndicator} />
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
          <VASInfoCard
            title="Extended Warranty"
            subtitle={warrantyLead?.extended_warranty?.expiry_date
              ? `Exp: ${formatDate(warrantyLead.extended_warranty.expiry_date)}`
              : warrantyLead ? 'Not Available' : 'N/A'}
            icon="shield-checkmark"
            leadStatus={warrantyLead?.lead_status}
            displayBadge={warrantyLead?.display_badge}
            onConvert={warrantyLead ? () => onConvertPress(warrantyLead, 'Extended Warranty') : undefined}
            isConverting={warrantyLead?.id != null && convertingLeadId === warrantyLead.id}
            isPendingConvert={isPending(warrantyLead)}
            onPress={warrantyLead?.extended_warranty ? () => handleCardPress('Extended Warranty Details', warrantyLead.extended_warranty) : undefined}
            detailData={warrantyLead?.extended_warranty}
          />

          <VASInfoCard
            title="Battery Details"
            subtitle={batteryLead?.battery?.battery_expiry_date
              ? `Exp: ${formatDate(batteryLead.battery.battery_expiry_date)}`
              : batteryLead?.battery?.health_status || (batteryLead ? 'Not Available' : 'N/A')}
            icon="battery-charging"
            leadStatus={batteryLead?.lead_status}
            displayBadge={batteryLead?.display_badge}
            onConvert={batteryLead ? () => onConvertPress(batteryLead, 'Battery') : undefined}
            isConverting={batteryLead?.id != null && convertingLeadId === batteryLead.id}
            isPendingConvert={isPending(batteryLead)}
            onPress={batteryLead?.battery ? () => handleCardPress('Battery Details', batteryLead.battery) : undefined}
            detailData={batteryLead?.battery}
          />

          <VASInfoCard
            title="Tyre Details"
            subtitle={tyreLead?.tyre?.condition || (tyreLead ? 'Not Available' : 'N/A')}
            icon="ellipse"
            leadStatus={tyreLead?.lead_status}
            displayBadge={tyreLead?.display_badge}
            onConvert={tyreLead ? () => onConvertPress(tyreLead, 'Tyre') : undefined}
            isConverting={tyreLead?.id != null && convertingLeadId === tyreLead.id}
            isPendingConvert={isPending(tyreLead)}
            onPress={tyreLead?.tyre ? () => handleCardPress('Tyre Details', tyreLead.tyre) : undefined}
            detailData={tyreLead?.tyre}
          />

          <DetailModal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            title={modalTitle}
            data={modalData}
          />
        </View>
      )}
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  expandedContent: {
    marginTop: Spacing.md,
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
