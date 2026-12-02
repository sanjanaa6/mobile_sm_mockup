/**
 * ScreenContainer Component
 * Common screen wrapper with header and safe area
 */

import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '@/styles';
import { Spacing } from '@/styles';
import { TABLET_CONTENT_MAX_WIDTH, useResponsive } from '@/hooks/useResponsive';

export interface ScreenContainerProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  showScrollView?: boolean;
  scrollViewProps?: {
    contentContainerStyle?: ViewStyle;
    showsVerticalScrollIndicator?: boolean;
    keyboardShouldPersistTaps?: 'handled' | 'always' | 'never';
  };
  keyboardAvoidingView?: boolean;
  style?: ViewStyle;
  /** Opt out of the tablet max-width, for screens that want the full width. */
  fullWidth?: boolean;
}

export function ScreenContainer({
  children,
  header,
  showScrollView = true,
  scrollViewProps,
  keyboardAvoidingView = true,
  style,
  fullWidth = false,
}: ScreenContainerProps) {
  const { colors } = useAppTheme();
  const { isTablet } = useResponsive();

  // On an iPad the phone layout would otherwise stretch across the full
  // screen. Centre the content in a readable column instead. The header is
  // left full-bleed so it still reads as a navigation bar.
  const tabletContentStyle: ViewStyle | undefined =
    isTablet && !fullWidth
      ? { width: '100%', maxWidth: TABLET_CONTENT_MAX_WIDTH, alignSelf: 'center' }
      : undefined;

  const content = (
    <>
      {header}
      {showScrollView ? (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            tabletContentStyle,
            scrollViewProps?.contentContainerStyle,
          ]}
          showsVerticalScrollIndicator={scrollViewProps?.showsVerticalScrollIndicator ?? false}
          keyboardShouldPersistTaps={scrollViewProps?.keyboardShouldPersistTaps ?? 'handled'}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, tabletContentStyle]}>{children}</View>
      )}
    </>
  );

  const Container = keyboardAvoidingView ? KeyboardAvoidingView : View;

  return (
    <Container
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background.primary }, style]}
    >
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {content}
      </SafeAreaView>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  content: {
    flex: 1,
    padding: Spacing.lg,
  },
});
