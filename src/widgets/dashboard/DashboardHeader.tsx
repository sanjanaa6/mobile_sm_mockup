import { useAppTheme } from '@/styles';
import { Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import { Box, HStack, Pressable, Text } from '@gluestack-ui/themed';
import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface DashboardHeaderProps {
  title?: string;
  onMenuPress: () => void;
}

export function DashboardHeader({ 
  title = 'SA Recommendation',
  onMenuPress 
}: DashboardHeaderProps) {
  const { colors } = useAppTheme();
  return (
    <SafeAreaView style={[styles.headerSafeArea, { backgroundColor: colors.header.background }]} edges={['top']}>
      <HStack
        style={[styles.header, { backgroundColor: colors.header.background }]}
        justifyContent="space-between"
        alignItems="center"
      >
        <HStack space="sm" alignItems="center">
          <Pressable onPress={onMenuPress} style={styles.menuButton}>
            <Ionicons name="menu" size={24} color={colors.header.icon} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>{title}</Text>
        </HStack>
        
        <Box style={styles.profileIconContainer}>
          <Ionicons name="person-circle" size={32} color={colors.header.icon} />
        </Box>
      </HStack>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerSafeArea: {},
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    height: 48,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  menuButton: {
    padding: Spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  profileIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
