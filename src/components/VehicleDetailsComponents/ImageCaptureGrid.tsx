/**
 * ImageCaptureGrid Component
 * Capture vehicle damage assessment images per direction.
 * Multiple images can be added per direction (front, back, left, right).
 */

import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useResponsive } from '@/hooks/useResponsive';

interface CapturedImage {
  uri: string;
  direction: string;
}

interface ImageCaptureGridProps {
  onImagesCaptured: (images: CapturedImage[]) => void;
}

const VIEW_CONFIG = [
  { direction: 'front', label: 'Front View', icon: 'car-outline' },
  { direction: 'right', label: 'Right View', icon: 'car-outline' },
  { direction: 'left', label: 'Left View', icon: 'car-outline' },
  { direction: 'rear', label: 'Back View', icon: 'car-outline' },
];

const MAX_IMAGES = 16;

type ImagesByDirection = Record<string, CapturedImage[]>;

export function ImageCaptureGrid({ onImagesCaptured }: ImageCaptureGridProps) {
  const { isTablet } = useResponsive();
  // 72px thumbnails are too small to judge damage on a 12.9" iPad
  const thumbSize = isTablet ? { width: 104, height: 104 } : undefined;
  const { colors } = useAppTheme();
  const [imagesByDirection, setImagesByDirection] = useState<ImagesByDirection>({});

  const totalImages = Object.values(imagesByDirection).reduce(
    (sum, images) => sum + images.length,
    0
  );

  const notifyChange = (next: ImagesByDirection) => {
    const flat = Object.values(next).flat();
    onImagesCaptured(flat);
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Camera Permission Required',
        'Camera access is needed to capture vehicle images for assessment.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };

  const captureImage = async (direction: string) => {
    if (totalImages >= MAX_IMAGES) {
      Alert.alert('Limit Reached', `You can capture a maximum of ${MAX_IMAGES} images in total.`);
      return;
    }

    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        aspect: [4, 3],
        quality: 0.1,
        base64: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const newImage: CapturedImage = {
          uri: result.assets[0].uri,
          direction,
        };

        const updated = {
          ...imagesByDirection,
          [direction]: [...(imagesByDirection[direction] || []), newImage],
        };

        setImagesByDirection(updated);
        notifyChange(updated);
      }
    } catch (error) {
      console.error('Error capturing image:', error);
      Alert.alert('Error', 'Failed to capture image. Please try again.');
    }
  };

  const removeImage = (direction: string, uri: string) => {
    const updated: ImagesByDirection = {
      ...imagesByDirection,
      [direction]: (imagesByDirection[direction] || []).filter((img) => img.uri !== uri),
    };

    setImagesByDirection(updated);
    notifyChange(updated);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: colors.text.primary }]}>Damage Assessment Images</Text>
      <Text style={[styles.subtitle, { color: colors.text.tertiary }]}>
        Capture images from all angles for accurate assessment
      </Text>

      {VIEW_CONFIG.map((config) => {
        const images = imagesByDirection[config.direction] || [];

        return (
          <View key={config.direction} style={styles.directionBlock}>
            <View style={styles.directionHeader}>
              <Text style={[styles.directionLabel, { color: colors.text.secondary }]}>
                {config.label}
              </Text>
              <Text style={[styles.directionCount, { color: colors.text.tertiary }]}>
                {images.length} captured
              </Text>
            </View>

            <View style={styles.thumbRow}>
              {images.map((img) => (
                <View key={img.uri} style={styles.thumbContainer}>
                  <Image source={{ uri: img.uri }} style={[styles.thumb, thumbSize]} contentFit="cover" />
                  <Pressable
                    onPress={() => removeImage(config.direction, img.uri)}
                    style={styles.removeButton}
                    hitSlop={6}
                  >
                    <Ionicons name="close-circle" size={22} color={colors.semantic.error} />
                  </Pressable>
                </View>
              ))}

              <Pressable
                style={[
                  styles.addSlot,
                  thumbSize,
                  { borderColor: colors.border.light, backgroundColor: colors.background.secondary },
                ]}
                onPress={() => captureImage(config.direction)}
              >
                <Ionicons name="camera" size={24} color={colors.misc.disabled} />
                <Text style={[styles.captureLabel, { color: colors.text.secondary }]}>Add</Text>
              </Pressable>
            </View>
          </View>
        );
      })}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 12,
    marginBottom: Spacing.lg,
  },
  directionBlock: {
    marginBottom: Spacing.lg,
  },
  directionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  directionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  directionCount: {
    fontSize: 12,
  },
  thumbRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  thumbContainer: {
    position: 'relative',
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.md,
  },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 11,
  },
  addSlot: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureLabel: {
    fontSize: 11,
    fontWeight: '500',
    marginTop: Spacing.xs,
  },
});
