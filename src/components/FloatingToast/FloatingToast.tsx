/**
 * FloatingToast
 * A subtle, auto-dismissing, non-interactive notification that slides in
 * from the top of the screen and fades out automatically.
 *
 * Usage:
 *   const { showToast, ToastComponent } = useFloatingToast();
 *   showToast('Plate detected!', 'success');
 *   return <>{ToastComponent}</>;
 */

import { useAppTheme } from "@/styles";
import { Ionicons } from "@expo/vector-icons";
import React, { useCallback, useRef, useState } from "react";
import { Animated, Platform, StyleSheet, Text } from "react-native";

type ToastType = "success" | "error" | "info";

interface ToastConfig {
  message: string;
  type: ToastType;
}

const TOAST_DURATION = 2800; // ms visible
const ANIM_DURATION = 320; // ms slide/fade

export function useFloatingToast() {
  const { colors } = useAppTheme();
  const typeConfig: Record<ToastType, { bg: string; iconColor: string; icon: string }> = {
    success: { bg: colors.semantic.success, iconColor: '#fff', icon: 'checkmark-circle' },
    error: { bg: colors.semantic.error, iconColor: '#fff', icon: 'alert-circle' },
    info: { bg: colors.semantic.info, iconColor: '#fff', icon: 'information-circle' },
  };
  const [config, setConfig] = useState<ToastConfig>({
    message: "",
    type: "success",
  });
  const [visible, setVisible] = useState(false);

  const translateY = useRef(new Animated.Value(-80)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, type: ToastType = "success") => {
      // Clear any running dismiss timer
      if (dismissTimer.current) clearTimeout(dismissTimer.current);

      // Reset immediately so re-trigger works mid-animation
      translateY.setValue(-80);
      opacity.setValue(0);
      setConfig({ message, type });
      setVisible(true);

      // Slide in + fade in
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          speed: 18,
          bounciness: 6,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: ANIM_DURATION,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto-dismiss after TOAST_DURATION
      dismissTimer.current = setTimeout(() => {
        Animated.parallel([
          Animated.timing(translateY, {
            toValue: -80,
            duration: ANIM_DURATION,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: ANIM_DURATION,
            useNativeDriver: true,
          }),
        ]).start(() => setVisible(false));
      }, TOAST_DURATION);
    },
    [translateY, opacity],
  );

  const cfg = typeConfig[config.type];

  const ToastComponent = visible ? (
    <Animated.View
      pointerEvents="none" // non-interactable
      style={[
        styles.container,
        { backgroundColor: cfg.bg, transform: [{ translateY }], opacity },
      ]}
    >
      <Ionicons name={cfg.icon as any} size={20} color={cfg.iconColor} />
      <Text style={styles.message} numberOfLines={2}>
        {config.message}
      </Text>
    </Animated.View>
  ) : null;

  return { showToast, ToastComponent };
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: Platform.OS === "ios" ? 56 : 16,
    left: 16,
    right: 16,
    zIndex: 9999,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  message: {
    flex: 1,
    color: '#f9fafb',
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 20,
  },
});
