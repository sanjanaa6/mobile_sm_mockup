/**
 * VehicleDetailsScreen Component
 *
 * Visit flow:
 *  1. On open, Check Status calls lookupVehicle once: a fresh RC Pro lookup on the
 *     server and a preview of the leads. Nothing is created yet.
 *  2. The SA reviews Policy / VAS / Damage, marks Convert on proposed leads and
 *     optionally attaches damage images.
 *  3. Submit calls submitVisit, which creates the leads from that stored lookup
 *     (no second RC Pro call). Without images no Dent lead is created.
 */

import { Button } from '@/components/Button';
import {
    DamageInfoSection,
    PolicyInfoSection,
    PreviousVisitSection,
    VASInfoSection,
    VehicleHeader,
} from '@/components/VehicleDetailsComponents';
import { useMobileMockStore } from '@/data/mobileMockStore';
import { lookupVehicle, submitVisit } from '@/features/vehicles/api';
import { VehicleDetailsSkeleton } from '@/shared/components/skeletons';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { VehicleLookupData } from '@/types/vehicle';
import { compressImage } from '@/utils/imageCompressor';
import { Ionicons } from '@expo/vector-icons';
import { classifyError, isNetworkError } from '@shared/utils/errorHandler';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTabletContentStyle } from '@/hooks/useResponsive';

export function VehicleDetailsScreen() {
  const tabletContentStyle = useTabletContentStyle();
  const { colors } = useAppTheme();
  const params = useLocalSearchParams();
  const router = useRouter();
  const registrationNumber = params.registrationNumber as string;

  const [lookup, setLookup] = useState<VehicleLookupData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturedImages, setCapturedImages] = useState<{ uri: string; direction: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDamageCapture, setShowDamageCapture] = useState(false);
  const snap = useMobileMockStore();
  const visitReasons = snap.purposeOfVisits.filter(
    (p) => p.isActive && (p.visibleTo === 'Both' || p.visibleTo === 'SA'),
  );
  const [selectedPurpose, setSelectedPurpose] = useState<string>(
    visitReasons[0]?.reason ?? 'Periodic Maintenance Service',
  );
  // Proposed leads the SA converted; Submit creates them as Confirmed.
  const [pendingConverts, setPendingConverts] = useState<string[]>([]);

  // The registration number as the server normalized it (no spaces or dashes).
  const visitRegistration = lookup?.vehicle.registration_number ?? registrationNumber;

  /**
   * Check Status. Each call is a paid RC Pro lookup, so it runs once when the
   * screen opens and again only on an explicit pull-to-refresh — never on refocus.
   */
  const runLookup = useCallback(async () => {
    if (!registrationNumber) {
      setError('No registration number provided');
      setIsLoading(false);
      return;
    }

    setError(null);
    try {
      const data = await lookupVehicle(registrationNumber);
      setLookup(data);
      // Keep the SA's Convert marks for types that are still proposed in the new
      // preview; a type that now has an existing lead no longer needs one. Dent is
      // not a preview card (it comes from photos), so its mark is kept as is.
      setPendingConverts((prev) =>
        prev.filter(
          (submodule) =>
            submodule === 'Dent' ||
            data.leads.some((lead) => lead.id === null && lead.submodule === submodule),
        ),
      );
    } catch (err) {
      console.error('Error checking vehicle status:', err);
      const message = classifyError(err).message;
      setError(message);
      Alert.alert('Error', message, [
        { text: 'Go Back', onPress: () => router.back() },
        { text: 'Retry', onPress: () => runLookup() },
      ]);
    }
  }, [registrationNumber, router]);

  useEffect(() => {
    setIsLoading(true);
    runLookup().finally(() => setIsLoading(false));
  }, [runLookup]);

  const handleBack = () => {
    router.back();
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await runLookup();
    setIsRefreshing(false);
  };

  const handleImagesCaptured = useCallback((images: { uri: string; direction: string }[]) => {
    setCapturedImages(images);
  }, []);

  const togglePendingConvert = useCallback((submodule: string) => {
    setPendingConverts((prev) =>
      prev.includes(submodule) ? prev.filter((s) => s !== submodule) : [...prev, submodule],
    );
  }, []);

  const compressCapturedImages = async (images: { uri: string; direction: string }[]) => {
    try {
      return await Promise.all(
        images.map(async (img) => ({ ...img, uri: await compressImage(img.uri) }))
      );
    } catch (error) {
      console.error('Error compressing images, uploading originals:', error);
      return images;
    }
  };

  // Set synchronously on the first tap, so a quick second tap cannot start another
  // submit before the disabled button has re-rendered.
  const submitInFlightRef = useRef(false);

  const handleSubmit = async () => {
    if (!lookup || submitInFlightRef.current) return;
    submitInFlightRef.current = true;
    setIsSubmitting(true);

    try {
      const images =
        capturedImages.length > 0 ? await compressCapturedImages(capturedImages) : [];

      await submitVisit({
        registrationNumber: visitRegistration,
        lookupId: lookup.lookup_id,
        purposeOfVisit: selectedPurpose,
        // Dent is only created from images, so a Dent convert without images is dropped.
        convertSubmodules: pendingConverts.filter((s) => s !== 'Dent' || images.length > 0),
        images,
      });

      // Leads are created; go back to the dashboard for the next vehicle.
      router.back();
    } catch (err) {
      console.error('Error submitting visit:', err);
      if (isNetworkError(err)) {
        // No reply: the server may still have created the leads and saved the
        // photos. Submitting again could add the photos twice, so the SA checks
        // first; the new preview shows what already exists.
        Alert.alert(
          'Submit may not have finished',
          'The connection dropped before the server replied, so the leads may already be saved. Check status again to see what was created before submitting again.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Check status again', onPress: handleRefresh },
          ],
        );
      } else {
        Alert.alert('Submit failed', classifyError(err).message, [
          { text: 'OK', style: 'cancel' },
          { text: 'Check status again', onPress: handleRefresh },
        ]);
      }
    } finally {
      submitInFlightRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <VehicleDetailsSkeleton />;
  }

  if (error || !lookup) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background.primary }]}>
        <Ionicons name="alert-circle" size={48} color={colors.semantic.error} />
        <Text style={[styles.errorText, { color: colors.semantic.error }]}>{error || 'No data available'}</Text>
        <Button onPress={handleBack} style={styles.retryButton}>
          Go Back
        </Button>
      </View>
    );
  }

  const dentConvertMarked = pendingConverts.includes('Dent');

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      {/* Header */}
      <SafeAreaView style={[styles.headerSafeArea, { backgroundColor: colors.header.background }]} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <Pressable onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.header.icon} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>SA Recommendation</Text>
          <View style={styles.placeholder} />
        </View>
      </SafeAreaView>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, tabletContentStyle]}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={true}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            // A refresh mid-submit would swap the lookup the submit is using.
            enabled={!isSubmitting}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }
      >
        {/* Vehicle Header */}
        <VehicleHeader vehicle={lookup.vehicle} />

        {/* RC Pro could not be reached: no Policy/VAS preview, images can still be submitted. */}
        {!lookup.rc_available && (
          <View style={[styles.infoBadge, { backgroundColor: colors.leadStatus.HOT.bg, borderColor: colors.semantic.warning }]}>
            <Ionicons name="information-circle" size={16} color={colors.semantic.warning} />
            <Text style={[styles.infoBadgeText, { color: colors.leadStatus.HOT.text }]}>
              Vehicle details are unavailable right now. You can still attach damage images and submit.
            </Text>
          </View>
        )}
        {lookup.source === 'cache' && (
          <View style={[styles.infoBadge, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
            <Ionicons name="time-outline" size={16} color={colors.text.secondary} />
            <Text style={[styles.infoBadgeText, { color: colors.text.secondary }]}>
              Showing saved vehicle data; live RC details were unavailable.
            </Text>
          </View>
        )}

        {/* Policy / VAS: proposed leads (created on Submit) and existing ones */}
        <PolicyInfoSection
          leads={lookup.leads}
          pendingConverts={pendingConverts}
          onTogglePendingConvert={togglePendingConvert}
        />
        <VASInfoSection
          leads={lookup.leads}
          pendingConverts={pendingConverts}
          onTogglePendingConvert={togglePendingConvert}
        />

        {/* Damage: the previous capture for reference, plus new images for this visit */}
        <DamageInfoSection
          leads={lookup.dent_history ? [lookup.dent_history] : []}
          isHistory
          showDamageCapture={showDamageCapture}
          onToggleDamageCapture={() => setShowDamageCapture(prev => !prev)}
          onImagesCaptured={handleImagesCaptured}
          hasNewImages={capturedImages.length > 0}
          pendingConvert={dentConvertMarked && capturedImages.length > 0}
          onTogglePendingConvert={() => togglePendingConvert('Dent')}
        />

        {/* Previous Visit History */}
        <PreviousVisitSection registrationNumber={visitRegistration} />

        {/* Purpose of Visit (configured by SuperAdmin in Admin -> Settings) */}
        {visitReasons.length > 0 && (
          <View
            style={[
              styles.purposeCard,
              { backgroundColor: colors.background.card, borderColor: colors.border.light },
            ]}
          >
            <Text style={[styles.purposeLabel, { color: colors.text.primary }]}>
              Purpose of Visit
            </Text>
            <Text style={[styles.purposeSub, { color: colors.text.secondary }]}>
              Select reason for customer&apos;s branch arrival
            </Text>
            <View style={styles.purposeRow}>
              {visitReasons.map((item) => {
                const active = selectedPurpose === item.reason;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setSelectedPurpose(item.reason)}
                    style={[
                      styles.purposeChip,
                      {
                        backgroundColor: active ? colors.brand.primary : colors.background.tertiary,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.purposeChipText,
                        { color: active ? '#FFFFFF' : colors.text.primary },
                      ]}
                    >
                      {item.reason}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Submit: creates the leads. Works with or without damage images. */}
        <Button
          onPress={handleSubmit}
          isLoading={isSubmitting}
          isDisabled={isSubmitting}
          size="lg"
          style={[styles.continueButton, { backgroundColor: colors.brand.primary }]}
        >
          {capturedImages.length > 0 ? 'Upload & Submit' : 'Submit'}
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  headerSafeArea: {},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    height: 48,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
  },
  errorText: {
    marginTop: Spacing.md,
    fontSize: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing['2xl'],
  },
  continueButton: {
    height: 48,
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  infoBadgeText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: Spacing.xs,
  },
  purposeCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  purposeLabel: { fontSize: 14, fontWeight: '700' },
  purposeSub: { fontSize: 11, marginTop: 2, marginBottom: Spacing.sm },
  purposeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  purposeChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  purposeChipText: { fontSize: 12, fontWeight: '600' },
});
