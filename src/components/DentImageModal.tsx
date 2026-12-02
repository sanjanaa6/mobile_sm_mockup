import { useAppTheme } from '@/styles';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import {
    HStack,
    Modal,
    ModalBackdrop,
    ModalContent,
    Text,
    VStack,
} from '@gluestack-ui/themed';
import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import {
    createAnimatedComponent,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

const AnimatedImage = createAnimatedComponent(ExpoImage);

interface DentImageModalProps {
  isVisible: boolean;
  onClose: () => void;
  image: any;
  details: any[];
}

export function DentImageModal({
  isVisible,
  onClose,
  image,
  details,
}: DentImageModalProps) {
  const { colors, isDark } = useAppTheme();
  // All hooks MUST be called before any early returns (Rules of Hooks)
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);
  const savedTranslateY = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1);
    savedScale.value = 1;
    translateX.value = withSpring(0);
    translateY.value = withSpring(0);
    savedTranslateX.value = 0;
    savedTranslateY.value = 0;
  }, [image]);

  // Safe to early-return after all hooks are declared
  const relevantDetails = details || [];

  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      const next = savedScale.value * e.scale;
      scale.value = Math.min(Math.max(next, 0.5), 4);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value < 1) {
        scale.value = withSpring(1);
        savedScale.value = 1;
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      }
    });

  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      if (scale.value > 1) {
        // Reset to original
        scale.value = withSpring(1);
        savedScale.value = 1;
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        savedTranslateX.value = 0;
        savedTranslateY.value = 0;
      } else {
        // Zoom to 2x
        scale.value = withSpring(2);
        savedScale.value = 2;
      }
    });

  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      if (scale.value <= 1) return;
      translateX.value = savedTranslateX.value + e.translationX;
      translateY.value = savedTranslateY.value + e.translationY;
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
      savedTranslateY.value = translateY.value;
    });

  const composedGesture = Gesture.Simultaneous(pinchGesture, doubleTapGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  if (!image) return null;

  const direction = image.image_direction
    ? image.image_direction.charAt(0).toUpperCase() + image.image_direction.slice(1)
    : 'Unknown';

  return (
    <Modal isOpen={isVisible} onClose={onClose} size="full">
      <ModalBackdrop bg="rgba(0,0,0,0.92)" />
      <ModalContent bg="#000" borderRadius={0} style={styles.modalContent}>

        {/* Close button */}
        <TouchableOpacity style={styles.closeBtn} onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close" size={28} color="#fff" />
        </TouchableOpacity>

        {/* Damage badge */}
        {image.has_damage && (
          <View style={[styles.damageBadge, { backgroundColor: colors.semantic.error }]}>
            <Ionicons name="warning" size={13} color="#fff" />
            <Text style={styles.damageBadgeText}>Damage Detected</Text>
          </View>
        )}

        {/* IMAGE — fills all space above the strip */}
        <View style={styles.imageArea}>
          <GestureHandlerRootView style={StyleSheet.absoluteFill}>
            <GestureDetector gesture={composedGesture}>
              <AnimatedImage
                source={{ uri: image.image_url }}
                style={[StyleSheet.absoluteFill, animatedStyle]}
                contentFit="contain"
              />
            </GestureDetector>
          </GestureHandlerRootView>
        </View>

        {/* DETAILS STRIP — fixed, no scroll */}
        <View style={[styles.strip, { backgroundColor: isDark ? '#111827' : colors.background.secondary, borderTopColor: colors.border.default }]}>
          <HStack justifyContent="space-between" alignItems="center" mb={6}>
            <HStack space="xs" alignItems="center">
              <Ionicons name="car-outline" size={14} color={colors.text.tertiary} />
              <Text style={[styles.stripLabel, { color: colors.text.primary }]}>{direction} View</Text>
            </HStack>
            <View style={[styles.tag, image.has_damage ? { backgroundColor: colors.leadStatus.HOT.bg } : { backgroundColor: colors.leadType.EXTERNAL.bg }]}>
              <Text style={[styles.tagText, { color: image.has_damage ? colors.leadStatus.HOT.text : colors.semantic.success }]}>{image.has_damage ? 'Damage' : 'No Damage'}</Text>
            </View>
          </HStack>

          {relevantDetails.length > 0 ? (
            <VStack space="xs">
              {relevantDetails.slice(0, 3).map((d: any, i: number) => (
                <HStack key={i} justifyContent="space-between" alignItems="center">
                  <Text style={[styles.detailKey, { color: colors.text.secondary }]}>
                    {d.damage_type}{d.location ? ` · ${d.location}` : ''}
                  </Text>
                  {d.severity ? (
                    <View style={[styles.severityTag, { backgroundColor: colors.background.tertiary }]}>
                      <Text style={[styles.severityText, { color: colors.text.primary }]}>{d.severity}</Text>
                    </View>
                  ) : null}
                </HStack>
              ))}
              {relevantDetails.length > 3 && (
                <Text style={[styles.moreText, { color: colors.text.tertiary }]}>+{relevantDetails.length - 3} more</Text>
              )}
            </VStack>
          ) : image.has_damage ? (
            <Text style={[styles.noDetailText, { color: colors.text.tertiary }]}>Damage detected — no detail data available</Text>
          ) : (
            <Text style={[styles.noDetailText, { color: colors.text.tertiary }]}>No damage found on this panel</Text>
          )}

          <Text style={[styles.hint, { color: colors.text.tertiary }]}>Pinch · Double-tap · Drag to pan</Text>
        </View>

      </ModalContent>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    flex: 1,
    margin: 0,
    width: '100%',
    height: '100%',
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 20,
    padding: 6,
  },
  damageBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  damageBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  imageArea: {
    flex: 1,
  },
  strip: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
  },
  stripLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  detailKey: {
    fontSize: 12,
    flexShrink: 1,
    marginRight: 8,
  },
  severityTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
  },
  severityText: {
    fontSize: 11,
  },
  moreText: {
    fontSize: 11,
    marginTop: 2,
  },
  noDetailText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  hint: {
    fontSize: 10,
    textAlign: 'center',
    marginTop: 10,
  },
});
