import { theme } from '@/shared/config/theme';
import { useAppTheme } from '@/styles';
import { Box } from '@gluestack-ui/themed';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type LoginTab = 'email' | 'phone';

interface AuthTabSelectorProps {
  activeTab: LoginTab;
  onTabChange: (tab: LoginTab) => void;
}

export function AuthTabSelector({ activeTab, onTabChange }: AuthTabSelectorProps) {
  const { colors } = useAppTheme();
  return (
    <Box px={theme.spacing.lg} mb={theme.spacing.md}>
      <View style={[styles.tabBar, { backgroundColor: colors.background.tertiary }]}>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'email' && [
              styles.tabActive,
              { backgroundColor: colors.background.primary },
            ],
          ]}
          onPress={() => onTabChange('email')}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeTab === 'email'
                    ? colors.brand.primary
                    : colors.text.primary,
              },
              activeTab === 'email' && styles.tabTextActive,
            ]}
          >
            Email
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.tab,
            activeTab === 'phone' && [
              styles.tabActive,
              { backgroundColor: colors.background.primary },
            ],
          ]}
          onPress={() => onTabChange('phone')}
        >
          <Text
            style={[
              styles.tabText,
              {
                color:
                  activeTab === 'phone'
                    ? colors.brand.primary
                    : colors.text.primary,
              },
              activeTab === 'phone' && styles.tabTextActive,
            ]}
          >
            Phone
          </Text>
        </Pressable>
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    borderRadius: theme.borderRadius.lg,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.md,
  },
  tabActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 15,
  },
  tabTextActive: {
    fontWeight: '600',
  },
});
