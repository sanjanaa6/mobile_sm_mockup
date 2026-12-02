/**
 * DentFields Component
 * Dent-specific form fields with image upload
 */

import { BorderRadius, Spacing } from '@/theme';
import { DENT_SUBTYPE_OPTIONS, DentImageUpload, LeadFormData } from '@/types/lead';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAppTheme } from '@/styles';
import React, { useMemo, useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useResponsive } from '@/hooks/useResponsive';

interface DentFieldsProps {
  formData: LeadFormData;
  onChange: (field: keyof LeadFormData, value: any) => void;
}

const DIRECTIONS: Array<{ key: 'front' | 'rear' | 'left' | 'right'; label: string; icon: string }> = [
  { key: 'front', label: 'Front', icon: 'car-sport' },
  { key: 'rear', label: 'Rear', icon: 'car-sport' },
  { key: 'left', label: 'Left', icon: 'car-sport' },
  { key: 'right', label: 'Right', icon: 'car-sport' },
];

export function DentFields({ formData, onChange }: DentFieldsProps) {
  const { isTablet } = useResponsive();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors, isTablet), [colors, isTablet]);
  const [selectedDirection, setSelectedDirection] = useState<'front' | 'rear' | 'left' | 'right'>('front');

  const dentImages = formData.dentImages || [];

  const getImageForDirection = (direction: string): DentImageUpload | undefined => {
    return dentImages.find((img) => img.direction === direction);
  };

  const handleImagePick = async (source: 'camera' | 'gallery') => {
    try {
      let result;

      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Camera permission is needed to take photos.');
          return;
        }

        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.1,
        });
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Gallery permission is needed to select photos.');
          return;
        }

        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.1,
        });
      }

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImage: DentImageUpload = {
          direction: selectedDirection,
          hasDamage: true,
          localUri: result.assets[0].uri,
        };

        const updatedImages = [...dentImages.filter((img) => img.direction !== selectedDirection), newImage];
        onChange('dentImages', updatedImages);
      }
    } catch (error) {
      console.error('Image picker error:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const showImagePickerOptions = () => {
    Alert.alert(
      'Add Photo',
      'Choose photo source',
      [
        { text: 'Camera', onPress: () => handleImagePick('camera') },
        { text: 'Gallery', onPress: () => handleImagePick('gallery') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Dent Assessment</Text>

      {/* Dent Subtype */}
      <View style={styles.fieldContainer}>
        <Text style={styles.label}>
          Damage Type <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.optionsContainer}>
          {DENT_SUBTYPE_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.optionButton,
                formData.dentSubtype === option && styles.optionButtonActive,
              ]}
              onPress={() => onChange('dentSubtype', option)}
            >
              <Text
                style={[
                  styles.optionText,
                  formData.dentSubtype === option && styles.optionTextActive,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Direction Selector */}
      <Text style={styles.label}>Vehicle Images</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.directionScroll}
        contentContainerStyle={styles.directionContainer}
      >
        {DIRECTIONS.map((direction) => (
          <TouchableOpacity
            key={direction.key}
            style={[
              styles.directionButton,
              selectedDirection === direction.key && styles.directionButtonActive,
            ]}
            onPress={() => setSelectedDirection(direction.key)}
          >
            <Ionicons
              name={direction.icon as any}
              size={24}
              color={selectedDirection === direction.key ? '#FFFFFF' : colors.text.primary}
            />
            <Text
              style={[
                styles.directionText,
                selectedDirection === direction.key && styles.directionTextActive,
              ]}
            >
              {direction.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Image Upload Area */}
      <View style={styles.imageSection}>
        <Text style={styles.imageLabel}>
          {selectedDirection.charAt(0).toUpperCase() + selectedDirection.slice(1)} View
        </Text>

        {(() => {
          const currentImage = getImageForDirection(selectedDirection);
          if (currentImage?.localUri) {
            return (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: currentImage.localUri }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.changeImageButton}
                  onPress={showImagePickerOptions}
                >
                  <Text style={styles.changeImageText}>Change Photo</Text>
                </TouchableOpacity>
              </View>
            );
          }
          return (
            <TouchableOpacity style={styles.uploadButton} onPress={showImagePickerOptions}>
              <Ionicons name="camera" size={32} color={colors.brand.primary} />
              <Text style={styles.uploadText}>Tap to add photo</Text>
              <Text style={styles.uploadSubtext}>Camera or Gallery</Text>
            </TouchableOpacity>
          );
        })()}
      </View>

      {/* Image Summary */}
      {dentImages.length > 0 && (
        <View style={styles.summaryContainer}>
          <Text style={styles.summaryTitle}>
            Photos Added: {dentImages.length}/4
          </Text>
          <View style={styles.thumbnailContainer}>
            {dentImages.map((img, index) => (
              <View key={index} style={styles.thumbnail}>
                <Image source={{ uri: img.localUri }} style={styles.thumbnailImage} />
                <Text style={styles.thumbnailLabel}>
                  {img.direction.charAt(0).toUpperCase() + img.direction.slice(1)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

function createStyles(colors: ReturnType<typeof useAppTheme>['colors'], isTablet = false) {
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
  directionScroll: {
    marginBottom: Spacing.md,
  },
  directionContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  directionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: colors.border.default,
    backgroundColor: colors.background.card,
    gap: Spacing.xs,
  },
  directionButtonActive: {
    backgroundColor: colors.brand.primary,
    borderColor: colors.brand.primary,
  },
  directionText: {
    fontSize: 14,
    color: colors.text.primary,
  },
  directionTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  imageSection: {
    marginTop: Spacing.md,
  },
  imageLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text.primary,
    marginBottom: Spacing.sm,
  },
  uploadButton: {
    height: 180,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border.default,
    borderRadius: BorderRadius.lg,
    backgroundColor: colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.brand.primary,
    marginTop: Spacing.sm,
  },
  uploadSubtext: {
    fontSize: 12,
    color: colors.text.tertiary,
    marginTop: Spacing.xs,
  },
  imagePreviewContainer: {
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: BorderRadius.lg,
    resizeMode: 'cover',
  },
  changeImageButton: {
    marginTop: Spacing.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    backgroundColor: colors.brand.primary,
    borderRadius: BorderRadius.md,
  },
  changeImageText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  summaryContainer: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: colors.background.tertiary,
    borderRadius: BorderRadius.lg,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: Spacing.sm,
  },
  thumbnailContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  thumbnail: {
    width: isTablet ? 100 : 70,
    alignItems: 'center',
  },
  thumbnailImage: {
    width: isTablet ? 88 : 60,
    height: isTablet ? 88 : 60,
    borderRadius: BorderRadius.md,
    resizeMode: 'cover',
  },
  thumbnailLabel: {
    fontSize: 11,
    color: colors.text.tertiary,
    marginTop: Spacing.xs,
  },
  });
}
