/**
 * DamageInfoSection Component
 * Section showing 4-view damage images with zoom functionality
 */

import { DentImageModal } from '@/components/DentImageModal';
import { ImageCaptureGrid } from './ImageCaptureGrid';
import { updateLeadStatus } from '@/features/vehicles/api';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { DentImage, Lead } from '@/types/vehicle';
import { findLeadBySubmodule, formatDate } from '@/utils/vehicleDetailsUtils';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

export interface DamageInfoSectionProps {
  leads: Lead[];
  showDamageCapture?: boolean;
  onToggleDamageCapture?: () => void;
  onImagesCaptured?: (images: { uri: string; direction: string }[]) => void;
  /**
   * The leads passed are the vehicle's previous Dent capture (camera or another SA),
   * shown for reference only. Convert then applies to the new Dent lead Submit creates.
   */
  isHistory?: boolean;
  /** Dent marked to be created as Confirmed on Submit. */
  pendingConvert?: boolean;
  onTogglePendingConvert?: () => void;
  /** New images are attached, so Submit will create (or add to) a Dent lead. */
  hasNewImages?: boolean;
}

const IMAGE_ORDER = ['front', 'right', 'left', 'rear'];

const DIRECTION_SECTIONS = [
  { direction: 'front', label: 'Front View' },
  { direction: 'right', label: 'Right View' },
  { direction: 'left', label: 'Left View' },
  { direction: 'rear', label: 'Back View' },
];

export function DamageInfoSection({
  leads,
  showDamageCapture = false,
  onToggleDamageCapture,
  onImagesCaptured,
  isHistory = false,
  pendingConvert = false,
  onTogglePendingConvert,
  hasNewImages = false,
}: DamageInfoSectionProps) {
  const { colors } = useAppTheme();
  const [localLeads, setLocalLeads] = useState<Lead[]>(leads);
  const [convertingLeadId, setConvertingLeadId] = useState<number | null>(null);
  const [selectedImage, setSelectedImage] = useState<DentImage | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setLocalLeads(leads);
  }, [leads]);

  const dentLead = findLeadBySubmodule(localLeads, 'Dent');

  const isDamageRecommended =
    dentLead?.lead_status === 'Hot' ||
    dentLead?.lead_status === 'Converted' ||
    dentLead?.lead_status === 'Confirmed' ||
    (dentLead?.dent?.dentImages?.some((img) => img.has_damage) ?? false);

  const getBadgeConfig = (leadStatus: string | undefined) => {
    switch (leadStatus) {
      case 'Hot':
        return { text: 'Recommended', backgroundColor: colors.semantic.success, textColor: colors.text.inverse };
      case 'Confirmed':
        return { text: 'Confirmed', backgroundColor: colors.text.primary, textColor: colors.text.inverse };
      case 'Converted':
        return { text: 'Converted', backgroundColor: colors.text.primary, textColor: colors.text.inverse };
      default:
        return { text: 'Not Recommended', backgroundColor: colors.semantic.error, textColor: colors.text.inverse };
    }
  };

  const handleConvertLead = async () => {
    if (onTogglePendingConvert) {
      // Visit flow: never converts the old lead; marks the new one for Submit.
      onTogglePendingConvert();
      return;
    }
    if (!dentLead || dentLead.id === null) return;
    const dentLeadId = dentLead.id;

    Alert.alert(
      'Convert Lead',
      'Convert Dent lead to Converted?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Convert',
          style: 'default',
          onPress: async () => {
            setConvertingLeadId(dentLeadId);
            
            try {
              const response = await updateLeadStatus(dentLeadId, 'Confirmed');
              
              if (response.success && response.data) {
                setLocalLeads(prev => 
                  prev.map(lead => 
                    lead.id === dentLeadId 
                      ? { ...lead, lead_status: response.data.lead_status as any }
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

  const sortedDentImages = dentLead?.dent?.dentImages
    ? [...dentLead.dent.dentImages].sort((a, b) => {
        const aIndex = IMAGE_ORDER.indexOf(a.image_direction);
        const bIndex = IMAGE_ORDER.indexOf(b.image_direction);
        return aIndex - bIndex;
      })
    : [];

  const existingByDirection: Record<string, DentImage[]> = {
    front: [],
    right: [],
    left: [],
    rear: [],
  };
  for (const img of sortedDentImages) {
    existingByDirection[img.image_direction]?.push(img);
  }

  const hasImages = sortedDentImages.length > 0;

  const badgeConfig = pendingConvert
    ? { text: 'Confirm on submit', backgroundColor: colors.brand.primary, textColor: colors.text.inverse }
    : isHistory
      ? {
          text: dentLead ? `Previous capture · ${formatDate(dentLead.created_at)}` : 'No previous capture',
          backgroundColor: colors.misc.disabled,
          textColor: colors.text.inverse,
        }
      : getBadgeConfig(dentLead?.lead_status);

  // In the visit flow Convert is only offered once new images are attached.
  const showConvert = onTogglePendingConvert
    ? hasNewImages
    : !!dentLead && dentLead.lead_status !== 'Converted' && dentLead.lead_status !== 'Confirmed';

  const handleImagePress = (image: DentImage) => {
    setSelectedImage(image);
  };

  const handleCloseModal = () => {
    setSelectedImage(null);
  };

  return (
    <View style={[styles.section, { backgroundColor: colors.background.primary }]}>
      <Pressable
        onPress={() => setIsExpanded(!isExpanded)}
        style={styles.header}
      >
        <View style={styles.titleRow}>
          <Ionicons name="car" size={20} color={colors.text.primary} />
          <Text style={[styles.title, { color: colors.text.primary }]}>Damage Information</Text>
          {convertingLeadId && (
            <ActivityIndicator size="small" color={colors.brand.primary} style={styles.loadingIndicator} />
          )}
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={isDamageRecommended ? colors.semantic.success : colors.misc.disabled}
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
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: badgeConfig.backgroundColor }]}>
              <Text style={[styles.badgeText, { color: badgeConfig.textColor }]}>
                {badgeConfig.text}
              </Text>
            </View>
            {showConvert && (
              <Pressable
                onPress={handleConvertLead}
                style={[styles.convertButton, { backgroundColor: colors.brand.primary }, convertingLeadId !== null && convertingLeadId === dentLead?.id && styles.convertButtonDisabled]}
                disabled={convertingLeadId !== null && convertingLeadId === dentLead?.id}
              >
                {convertingLeadId !== null && convertingLeadId === dentLead?.id ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.convertButtonText}>{pendingConvert ? 'Undo' : 'Convert'}</Text>
                )}
              </Pressable>
            )}
          </View>

          {hasImages ? (
            DIRECTION_SECTIONS.map((section) => {
              const sectionImages = existingByDirection[section.direction] || [];
              if (sectionImages.length === 0) return null;

              return (
                <View key={section.direction} style={styles.directionBlock}>
                  <View style={styles.directionHeader}>
                    <Text style={[styles.directionLabel, { color: colors.text.secondary }]}>
                      {section.label}
                    </Text>
                    <Text style={[styles.directionCount, { color: colors.text.tertiary }]}>
                      {sectionImages.length} captured
                    </Text>
                  </View>
                  <View style={styles.grid}>
                    {sectionImages.map((dentImage) => (
                      <Pressable
                        key={dentImage.id}
                        style={[styles.imageCard, { backgroundColor: colors.background.card }]}
                        onPress={() => handleImagePress(dentImage)}
                      >
                        <Image
                          source={{ uri: dentImage.image_url }}
                          style={styles.thumbnailImage}
                          contentFit="cover"
                          transition={150}
                          recyclingKey={`dent-${dentImage.id}`}
                        />
                        <View style={[styles.damageBadge, { backgroundColor: dentImage.has_damage ? colors.leadStatus.HOT.bg : colors.leadType.EXTERNAL.bg }]}>
                          <Text style={[styles.damageBadgeText, { color: dentImage.has_damage ? colors.semantic.error : colors.semantic.success }]}>
                            {dentImage.has_damage ? 'Damage' : 'No Damage'}
                          </Text>
                        </View>
                      </Pressable>
                    ))}
                  </View>
                </View>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="images-outline" size={36} color="#D1D5DB" />
                  <Text style={[styles.emptyStateText, { color: colors.text.secondary }]}>No damage images available</Text>
            </View>
          )}

          {(isHistory || !dentLead) && (
            <Pressable
              onPress={onToggleDamageCapture}
              style={[styles.addDamageButton, { backgroundColor: colors.brand.primary }]}
            >
              <Ionicons name="camera" size={18} color="#FFFFFF" />
              <Text style={styles.addDamageButtonText}>Add Dent Assessment</Text>
              <Ionicons name={showDamageCapture ? 'chevron-up' : 'chevron-down'} size={18} color="#FFFFFF" />
            </Pressable>
          )}

          {!isHistory &&
            dentLead &&
            dentLead.lead_status !== 'Confirmed' &&
            dentLead.lead_status !== 'Converted' && (
              <Pressable
                onPress={onToggleDamageCapture}
                style={[styles.addDamageButton, { backgroundColor: colors.brand.primary }]}
              >
                <Ionicons name="camera" size={18} color="#FFFFFF" />
                <Text style={styles.addDamageButtonText}>+ Damage Pics</Text>
                <Ionicons name={showDamageCapture ? 'chevron-up' : 'chevron-down'} size={18} color="#FFFFFF" />
              </Pressable>
            )}

          {showDamageCapture && (
            <ImageCaptureGrid onImagesCaptured={onImagesCaptured || (() => {})} />
          )}

          <DentImageModal
            isVisible={selectedImage !== null}
            onClose={handleCloseModal}
            image={selectedImage}
            details={selectedImage?.dentDetails || []}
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expandedContent: {
    marginTop: Spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.md,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  convertButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  convertButtonDisabled: {
    opacity: 0.7,
  },
  convertButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  directionBlock: {
    marginBottom: Spacing.md,
  },
  directionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  directionLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  directionCount: {
    fontSize: 12,
  },
  imageCard: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  damageBadge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  damageBadgeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  addDamageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.sm,
  },
  addDamageButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.sm,
  },
  emptyStateText: {
    fontSize: 13,
    textAlign: 'center',
  },
});
