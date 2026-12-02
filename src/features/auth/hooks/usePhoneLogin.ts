import { sendPhoneOTP, verifyPhoneOTP, type MockConfirmationResult } from '@/services/auth.api';
import { useState } from 'react';
import { Alert } from 'react-native';

interface PhoneLoginState {
  phone: string;
  otp: string;
  otpSent: boolean;
  phoneError: string | null;
  otpError: string | null;
  phoneLoading: boolean;
  confirmationResult: MockConfirmationResult | null;
}

interface PhoneLoginActions {
  setPhone: (phone: string) => void;
  setOtp: (otp: string) => void;
  clearPhoneError: () => void;
  clearOtpError: () => void;
  handleGetOtp: () => Promise<void>;
  handleVerifyOtp: () => Promise<void>;
  handleResendOtp: () => Promise<void>;
  resetOtpState: () => void;
}

export function usePhoneLogin(): PhoneLoginState & PhoneLoginActions {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<MockConfirmationResult | null>(null);

  const clearPhoneError = () => setPhoneError(null);
  const clearOtpError = () => setOtpError(null);

  const resetOtpState = () => {
    setOtpSent(false);
    setOtp('');
    setOtpError(null);
    setConfirmationResult(null);
  };

  const handleGetOtp = async () => {
    const clean = phone.trim();
    if (!clean || clean.length < 10) {
      setPhoneError('Enter a valid 10-digit mobile number');
      return;
    }
    setPhoneLoading(true);
    try {
      const formatted = clean.startsWith('+') ? clean : `+91${clean}`;
      const res = await sendPhoneOTP(formatted);
      setConfirmationResult(res);
      setOtpSent(true);
    } catch (error: any) {
      Alert.alert('OTP Error', error.message || 'Failed to send OTP');
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!confirmationResult) {
      setOtpError('Request OTP first');
      return;
    }
    if (otp.trim().length < 4) {
      setOtpError('Enter OTP');
      return;
    }
    setPhoneLoading(true);
    try {
      await verifyPhoneOTP(confirmationResult, otp.trim());
    } catch (error: any) {
      setOtpError(error.message || 'Invalid OTP');
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleResendOtp = async () => {
    await handleGetOtp();
  };

  return {
    phone,
    otp,
    otpSent,
    phoneError,
    otpError,
    phoneLoading,
    confirmationResult,
    setPhone,
    setOtp,
    clearPhoneError,
    clearOtpError,
    handleGetOtp,
    handleVerifyOtp,
    handleResendOtp,
    resetOtpState,
  };
}
