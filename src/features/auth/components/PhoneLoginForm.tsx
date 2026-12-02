import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useAppTheme } from '@/styles';
import { theme } from '@/shared/config/theme';
import { Card, VStack } from '@gluestack-ui/themed';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePhoneLogin } from '../hooks/usePhoneLogin';


export function PhoneLoginForm() {
  const { colors } = useAppTheme();
  const {
    phone,
    otp,
    otpSent,
    phoneError,
    otpError,
    phoneLoading,
    setPhone,
    setOtp,
    clearPhoneError,
    clearOtpError,
    handleGetOtp,
    handleVerifyOtp,
    handleResendOtp,
    resetOtpState,
  } = usePhoneLogin();

  return (
    <Card
      p={theme.spacing.xl}
      borderRadius={theme.borderRadius.xl}
      borderWidth={1}
      borderColor={colors.border.default}
      bg={colors.background.card}
      style={styles.cardShadow}
    >
      <VStack space="lg">
        <VStack space="xs">
          <Text style={[styles.label, { color: colors.text.primary }]}>Phone number</Text>
          <Input
            placeholder="e.g. +1 234 567 8900"
            placeholderTextColor={colors.text.tertiary}
            value={phone}
            onChangeText={(text) => {
              setPhone(text);
              clearPhoneError();
            }}
            keyboardType="phone-pad"
            autoCapitalize="none"
            isInvalid={!!phoneError}
            style={{ color: colors.text.primary }}
          />
          {phoneError && (
            <Text style={[styles.errorText, { color: colors.semantic.error }]}>
              {phoneError}
            </Text>
          )}
        </VStack>

        {!otpSent ? (
          <Button
            onPress={handleGetOtp}
            size="lg"
            style={styles.primaryButton}
            isLoading={phoneLoading}
            isDisabled={phoneLoading}
          >
            Get OTP
          </Button>
        ) : (
          <VStack space="lg">
            <VStack space="xs">
              <Text style={[styles.label, { color: colors.text.primary }]}>
                Enter 6-digit code
              </Text>
              <Input
                placeholder="000000"
                placeholderTextColor={colors.text.tertiary}
                value={otp}
                onChangeText={(text) => {
                  const digits = text.replace(/\D/g, '').slice(0, 6);
                  setOtp(digits);
                  clearOtpError();
                }}
                keyboardType="number-pad"
                maxLength={6}
                style={[styles.otpInput, { color: colors.text.primary }]}
                isInvalid={!!otpError}
                autoFocus
              />
              {otpError && (
                <Text style={[styles.errorText, { color: colors.semantic.error }]}>
                  {otpError}
                </Text>
              )}
            </VStack>

            <Button
              onPress={handleVerifyOtp}
              size="lg"
              style={styles.primaryButton}
              isLoading={phoneLoading}
              isDisabled={phoneLoading || otp.length !== 6}
            >
              Verify & sign in
            </Button>

            <View style={styles.resendContainer}>
              <TouchableOpacity
                onPress={resetOtpState}
                style={styles.resendPressable}
              >
                <Text style={[styles.resendText, { color: colors.brand.primary }]}>
                  Use a different number
                </Text>
              </TouchableOpacity>

              <Text style={[styles.resendSeparator, { color: colors.text.secondary }]}>
                •
              </Text>

              <TouchableOpacity
                onPress={handleResendOtp}
                style={styles.resendPressable}
                disabled={phoneLoading}
              >
                <Text
                  style={[
                    styles.resendText,
                    { color: phoneLoading ? colors.text.secondary : colors.brand.primary },
                  ]}
                >
                  Resend code
                </Text>
              </TouchableOpacity>
            </View>
          </VStack>
        )}
      </VStack>
    </Card>
  );
}

const styles = StyleSheet.create({
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    marginBottom: theme.spacing.xs,
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    marginTop: theme.spacing.xs,
    fontSize: 12,
  },
  primaryButton: {
    marginTop: theme.spacing.sm,
  },
  otpInput: {
    textAlign: 'center',
    letterSpacing: 8,
    fontSize: 20,
  },
  resendPressable: {
    paddingVertical: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '600',
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: theme.spacing.sm,
  },
  resendSeparator: {
    fontSize: 14,
    marginHorizontal: theme.spacing.xs,
  },
});
