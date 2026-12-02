/**
 * PreviousVisitSection Component
 * Section showing previous visit history (collapsed by default)
 * Fetches data from API when expanded
 */

import { getVehicleHistory } from '@/features/vehicles/api';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { DisplayBadge, Lead, VehicleDetailsData } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface PreviousVisitSectionProps {
  registrationNumber: string;
}

export function PreviousVisitSection({ registrationNumber }: PreviousVisitSectionProps) {
  const { colors } = useAppTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [historyData, setHistoryData] = useState<VehicleDetailsData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const toggleExpand = async () => {
    const newExpandedState = !isExpanded;
    setIsExpanded(newExpandedState);

    // Fetch data when expanding and not already fetched
    if (newExpandedState && !hasFetched) {
      await fetchHistory();
    }
  };

  const fetchHistory = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getVehicleHistory(registrationNumber);
      
      if (response.success && response.data) {
        setHistoryData(response.data);
      } else {
        setError(response.message || 'Failed to fetch history');
      }
    } catch (err) {
      console.error('Error fetching vehicle history:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch history');
    } finally {
      setIsLoading(false);
      setHasFetched(true);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const getBadgeConfig = (badge?: DisplayBadge) => {
    switch (badge) {
      case 'recommended':
        return { text: 'Recommended', backgroundColor: colors.semantic.success, textColor: colors.text.inverse };
      case 'confirmed':
        return { text: 'Converted', backgroundColor: colors.text.primary, textColor: colors.text.inverse };
      default:
        return { text: 'Not Recommended', backgroundColor: colors.background.tertiary, textColor: colors.text.secondary };
    }
  };

  const renderLeadCard = (lead: Lead, index: number) => (
    <View key={lead.id} style={[styles.leadCard, { backgroundColor: colors.background.card, borderColor: colors.border.default }]}>
      <View style={styles.leadHeader}>
        <View style={styles.leadHeaderLeft}>
          <Text style={[styles.leadNumber, { color: colors.text.primary }]}>Visit #{index + 1}</Text>
          <Text style={[styles.leadDate, { color: colors.text.tertiary }]}>{formatDate(lead.created_at)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getBadgeConfig(lead.display_badge).backgroundColor }]}>
          <Text style={[styles.statusText, { color: getBadgeConfig(lead.display_badge).textColor }]}>
            {getBadgeConfig(lead.display_badge).text}
          </Text>
        </View>
      </View>

      <View style={styles.leadDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="briefcase-outline" size={16} color={colors.text.tertiary} />
          <Text style={[styles.detailText, { color: colors.text.primary }]}>
            {lead.module} - {lead.submodule}
          </Text>
        </View>
        
        {lead.lead_notes && (
          <View style={styles.detailRow}>
            <Ionicons name="document-text-outline" size={16} color={colors.text.tertiary} />
            <Text style={[styles.detailText, { color: colors.text.primary }]} numberOfLines={2}>
              {lead.lead_notes}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Ionicons name="refresh-outline" size={16} color={colors.text.tertiary} />
          <Text style={[styles.detailText, { color: colors.text.primary }]}>
            Last updated: {formatDate(lead.updated_at)}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderContent = () => {
    if (isLoading) {
      return (
        <View style={[styles.loadingState, { backgroundColor: colors.background.tertiary }]}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={[styles.loadingText, { color: colors.text.tertiary }]}>Loading history...</Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={[styles.emptyState, { backgroundColor: colors.background.secondary }]}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.semantic.error} />
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>Error Loading History</Text>
          <Text style={[styles.emptySubtitle, { color: colors.text.tertiary }]}>{error}</Text>
        </View>
      );
    }

    if (!historyData || historyData.leads.length === 0) {
      return (
        <View style={[styles.emptyState, { backgroundColor: colors.background.secondary }]}>
          <Ionicons name="information-circle-outline" size={48} color={colors.text.tertiary} />
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>No Previous Data Found</Text>
          <Text style={[styles.emptySubtitle, { color: colors.text.tertiary }]}>
            This vehicle has no previous visit records.
          </Text>
        </View>
      );
    }

    return (
      <ScrollView 
        style={styles.leadsContainer}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {historyData.leads.map((lead, index) => renderLeadCard(lead, index))}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.section, { backgroundColor: colors.background.primary }]}>
      <Pressable onPress={toggleExpand} style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="time" size={20} color={colors.text.primary} />
          <Text style={[styles.title, { color: colors.text.primary }]}>Previous Visit History</Text>
        </View>
        <Ionicons 
          name={isExpanded ? "chevron-up" : "chevron-down"} 
          size={24} 
          color={colors.text.primary} 
        />
      </Pressable>

      {isExpanded && (
        <View style={styles.content}>
          {renderContent()}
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
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: Spacing.sm,
  },
  content: {
    marginTop: Spacing.md,
  },
  loadingState: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 14,
  },
  emptyState: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
  },
 emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
  },
  leadsContainer: {
    maxHeight: 400,
  },
  leadCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  leadHeaderLeft: {
    flex: 1,
  },
  leadNumber: {
    fontSize: 15,
    fontWeight: '600',
  },
  leadDate: {
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  leadDetails: {
    marginTop: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.xs,
  },
  detailText: {
    fontSize: 13,
    marginLeft: Spacing.xs,
    flex: 1,
  },
});
