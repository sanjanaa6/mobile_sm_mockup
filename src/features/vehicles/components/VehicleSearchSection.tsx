import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SearchInput } from '@/components/SearchInput';
import { theme } from '@/shared/config/theme';
import { useAppTheme } from '@/styles';
import { VehicleSuggestion } from '@/types/vehicle';
import { Ionicons } from '@expo/vector-icons';
import { VStack } from '@gluestack-ui/themed';
import React from 'react';
import { StyleSheet, View } from 'react-native';


interface VehicleSearchSectionProps {
  searchQuery: string;
  odometerReading: string;
  isButtonEnabled: boolean;
  isChecking: boolean;
  isCameraLoading: boolean;
  onSearchChange: (text: string) => void;
  onOdometerChange: (text: string) => void;
  onSelectSuggestion: (suggestion: VehicleSuggestion) => void;
  onCheckStatus: () => void;
  onCameraPress: () => void;
}

export function VehicleSearchSection({
  searchQuery,
  odometerReading,
  isButtonEnabled,
  isChecking,
  isCameraLoading,
  onSearchChange,
  onOdometerChange,
  onSelectSuggestion,
  onCheckStatus,
  onCameraPress,
}: VehicleSearchSectionProps) {
  const { colors } = useAppTheme();
  return (
    <VStack space="lg" style={styles.searchSection}>
      <SearchInput
        value={searchQuery}
        onChangeText={onSearchChange}
        onSelectSuggestion={onSelectSuggestion}
        placeholder="Enter Reg. Number..."
        debounceDelay={500}
        onCameraPress={onCameraPress}
        isCameraLoading={isCameraLoading}
      />

      <View style={styles.odometerContainer}>
        <Input
          placeholder="Odometer reading"
          placeholderTextColor={colors.text.tertiary}
          value={odometerReading}
          onChangeText={onOdometerChange}
          keyboardType="numeric"
          leftIcon={
            <Ionicons name="speedometer" size={24} color={colors.brand.primary} />
          }
        />
      </View>

      <Button
        onPress={onCheckStatus}
        isDisabled={!isButtonEnabled || isChecking}
        isLoading={isChecking}
        size="lg"
        style={[
          styles.checkButton,
          isButtonEnabled && !isChecking
            ? [styles.checkButtonEnabled, { backgroundColor: colors.brand.primary }]
            : [styles.checkButtonDisabled, { backgroundColor: colors.misc.disabled }],
        ]}
      >
        CHECK STATUS
      </Button>
    </VStack>
  );
}

const styles = StyleSheet.create({
  searchSection: {
    marginBottom: theme.spacing.lg,
  },
  odometerContainer: {
    marginHorizontal: theme.spacing.md,
  },
  checkButton: {
    height: 48,
    borderRadius: theme.borderRadius.lg,
    marginTop: theme.spacing.md,
  },
  checkButtonEnabled: {},
  checkButtonDisabled: {
    opacity: 0.7,
  },
});
