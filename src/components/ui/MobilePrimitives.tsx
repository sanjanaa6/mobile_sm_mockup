import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  rightAction,
  bottomSlot,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
  bottomSlot?: React.ReactNode;
}) {
  return (
    <SafeAreaView style={styles.headerSafe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {onBack ? (
            <Pressable onPress={onBack} style={styles.backBtn} hitSlop={8}>
              <Ionicons name="arrow-back" size={20} color={FEColors.textPrimary} />
            </Pressable>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={styles.headerSub} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>
        {rightAction ? <View style={styles.headerRight}>{rightAction}</View> : null}
      </View>
      {bottomSlot ? <View style={styles.headerBottom}>{bottomSlot}</View> : null}
    </SafeAreaView>
  );
}

export function CardSurface({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export type PillTone =
  | 'neutral'
  | 'success'
  | 'warning'
  | 'danger'
  | 'indigo'
  | 'blue'
  | 'emerald'
  | 'teal'
  | 'amber'
  | 'orange'
  | 'purple'
  | 'rose'
  | 'red';

const PILL_PALETTES: Record<PillTone, { bg: string; border: string; text: string }> = {
  neutral: { bg: FEColors.muted, border: FEColors.border, text: FEColors.textSecondary },
  success: { bg: FEColors.successBg, border: FEColors.successBorder, text: FEColors.successText },
  emerald: { bg: FEColors.successBg, border: FEColors.successBorder, text: FEColors.successText },
  teal: { bg: FEColors.tealBg, border: FEColors.tealBorder, text: FEColors.tealText },
  warning: { bg: FEColors.warningBg, border: FEColors.warningBorder, text: FEColors.warningText },
  amber: { bg: FEColors.warningBg, border: FEColors.warningBorder, text: FEColors.warningText },
  orange: { bg: FEColors.orangeBg, border: FEColors.orangeBorder, text: FEColors.orangeText },
  danger: { bg: FEColors.dangerBg, border: FEColors.dangerBorder, text: FEColors.dangerText },
  red: { bg: FEColors.dangerBg, border: FEColors.dangerBorder, text: FEColors.dangerText },
  rose: { bg: FEColors.roseBg, border: FEColors.roseBorder, text: FEColors.roseText },
  indigo: { bg: FEColors.indigoBg, border: FEColors.indigoBorder, text: FEColors.indigoText },
  blue: { bg: FEColors.infoBg, border: FEColors.infoBorder, text: FEColors.infoText },
  purple: { bg: FEColors.purpleBg, border: FEColors.purpleBorder, text: FEColors.purpleText },
};

export function StatusPill({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: PillTone;
}) {
  const palette = PILL_PALETTES[tone] ?? PILL_PALETTES.neutral;

  return (
    <View style={[styles.pill, { backgroundColor: palette.bg, borderColor: palette.border }]}>
      <Text style={[styles.pillText, { color: palette.text }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function GradientCardSurface({
  fromColor,
  toColor,
  children,
  style,
}: {
  fromColor: string;
  toColor: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const gradId = `grad-${fromColor.replace('#', '')}-${toColor.replace('#', '')}`;
  return (
    <View style={[styles.gradientCardWrap, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={fromColor} stopOpacity="1" />
            <Stop offset="100%" stopColor={toColor} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${gradId})`} />
      </Svg>
      <View style={styles.gradientCardInner}>{children}</View>
    </View>
  );
}

export function FilterChip({
  label,
  active,
  onPress,
  disabled,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.chip,
        active && styles.chipActive,
        disabled && { opacity: 0.45 },
      ]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SegmentedTabs<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.segScroll}
      contentContainerStyle={styles.segRow}
    >
      {items.map((item) => {
        const active = item.key === value;
        return (
          <Pressable
            key={item.key}
            onPress={() => onChange(item.key)}
            style={[styles.segTab, active && styles.segTabActive]}
          >
            <Text style={[styles.segText, active && styles.segTextActive]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
}: {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.searchBox}>
      <Ionicons name="search-outline" size={16} color={FEColors.textSubtle} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={FEColors.textSubtle}
        style={styles.searchInput}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <Ionicons name="close-circle" size={16} color={FEColors.textSubtle} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  disabled,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'danger';
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        isPrimary
          ? styles.btnPrimary
          : isDanger
            ? styles.btnDanger
            : styles.btnOutline,
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={15}
          color={isPrimary ? '#FFFFFF' : isDanger ? FEColors.dangerText : FEColors.textPrimary}
        />
      ) : null}
      <Text
        style={[
          styles.btnText,
          isPrimary
            ? { color: '#FFFFFF' }
            : isDanger
              ? { color: FEColors.dangerText }
              : { color: FEColors.textPrimary },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function BottomSheetModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.modalTitle}>{title}</Text>
              {subtitle ? <Text style={styles.modalSub}>{subtitle}</Text> : null}
            </View>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={22} color={FEColors.textMuted} />
            </Pressable>
          </View>
          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

export function KpiTile({
  label,
  value,
  hint,
  icon,
  tone = 'indigo',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone?: PillTone;
}) {
  const palette = PILL_PALETTES[tone] ?? PILL_PALETTES.indigo;
  return (
    <View style={[styles.kpiCard, { borderColor: FEColors.border }]}>
      <View style={styles.kpiTop}>
        <Text style={styles.kpiLabel} numberOfLines={1}>
          {label}
        </Text>
        <View style={[styles.kpiIconBox, { backgroundColor: palette.bg }]}>
          <Ionicons name={icon} size={15} color={palette.text} />
        </View>
      </View>
      <Text style={styles.kpiValue} numberOfLines={1}>
        {value}
      </Text>
      {hint ? (
        <Text style={styles.kpiHint} numberOfLines={1}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export function ProgressBar({
  percent,
  height = 5,
  color = FEColors.primary,
  trackColor = FEColors.primarySoftBg,
}: {
  percent: number;
  height?: number;
  color?: string;
  trackColor?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  return (
    <View style={[styles.track, { height, backgroundColor: trackColor }]}>
      <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  headerSafe: {
    backgroundColor: FEColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: FESpacing.lg,
    paddingVertical: FESpacing.md,
    backgroundColor: FEColors.surface,
    gap: 10,
  },
  headerBottom: {
    paddingHorizontal: FESpacing.lg,
    paddingBottom: FESpacing.sm,
    backgroundColor: FEColors.surface,
  },
  headerLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
    backgroundColor: FEColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '700', color: FEColors.textPrimary },
  headerSub: { fontSize: 12, color: FEColors.textMuted, marginTop: 1 },
  headerRight: { shrink: 0 } as ViewStyle,
  card: {
    backgroundColor: FEColors.surface,
    borderRadius: FERadius.lg,
    borderWidth: 1,
    borderColor: FEColors.border,
    padding: FESpacing.md,
  },
  pill: {
    borderRadius: FERadius.full,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  pillText: { fontSize: 10, fontWeight: '700' },
  chip: {
    borderRadius: FERadius.full,
    borderWidth: 1,
    borderColor: FEColors.border,
    backgroundColor: FEColors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 6,
  },
  chipActive: {
    backgroundColor: FEColors.primarySoftBg,
    borderColor: FEColors.primarySoftBorder,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: FEColors.textSecondary },
  chipTextActive: { color: FEColors.primaryHover, fontWeight: '700' },
  segScroll: {
    backgroundColor: FEColors.surface,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.border,
    flexGrow: 0,
  },
  segRow: { paddingHorizontal: FESpacing.lg, gap: 4 },
  segTab: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  segTabActive: { borderBottomColor: FEColors.primary },
  segText: { fontSize: 12, fontWeight: '600', color: FEColors.textMuted },
  segTextActive: { color: FEColors.primaryHover, fontWeight: '700' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 13, color: FEColors.textPrimary },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: FERadius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
  },
  btnPrimary: { backgroundColor: FEColors.primary, borderColor: FEColors.primary },
  btnOutline: { backgroundColor: FEColors.surface, borderColor: FEColors.borderStrong },
  btnDanger: { backgroundColor: FEColors.dangerBg, borderColor: FEColors.dangerBorder },
  btnText: { fontSize: 12, fontWeight: '700' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: FEColors.surface,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    maxHeight: '86%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: FESpacing.lg,
    paddingVertical: FESpacing.md,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.border,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: FEColors.textPrimary },
  modalSub: { fontSize: 12, color: FEColors.textMuted, marginTop: 2 },
  modalBody: { paddingHorizontal: FESpacing.lg, paddingVertical: FESpacing.md },
  track: {
    width: '100%',
    backgroundColor: FEColors.muted,
    borderRadius: FERadius.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: FEColors.primary,
    borderRadius: FERadius.full,
  },
  gradientCardWrap: {
    borderRadius: FERadius.lg,
    overflow: 'hidden',
  },
  gradientCardInner: {
    padding: FESpacing.md,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: FEColors.surface,
    borderRadius: FERadius.lg,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  kpiTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  kpiLabel: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: FEColors.textMuted,
  },
  kpiIconBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '800',
    color: FEColors.textPrimary,
    marginTop: 2,
  },
  kpiHint: {
    fontSize: 11,
    color: FEColors.textMuted,
  },
});
