# Firebase Phone Authentication Setup for Expo Go

## Overview

Firebase Phone Authentication is now properly configured with `expo-firebase-recaptcha` for Expo Go compatibility. The app uses an invisible reCAPTCHA verifier that handles security verification automatically.

## Firebase Console Configuration

### 1. Enable Phone Authentication

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Authentication** → **Sign-in method**
4. Click on **Phone** provider
5. Click **Enable** toggle
6. Click **Save**

### 2. Configure Test Phone Numbers (For Development)

For testing without sending real SMS:

1. In the Phone provider settings, scroll down to **Phone numbers for testing**
2. Click **Add phone number**
3. Add test numbers with format: `+[country code][number]`
   - Example for India: `+911234567890`
   - Set a test verification code (6 digits): `123456`
4. Click **Add**
5. Repeat for multiple test numbers if needed

### 3. Test the Application

**Using Test Numbers:**
1. Run your Expo app: `npx expo start`
2. Open the app on your device/simulator
3. Go to Login screen → Phone tab
4. Enter your test phone number: `+911234567890`
5. Click "Get OTP" (reCAPTCHA will verify invisibly)
6. Enter the test verification code: `123456`
7. Click "Verify & sign in"
8. You should be authenticated and redirected to the dashboard

**Using Real Numbers (in Expo Go):**
1. The app will send real SMS to the number
2. You'll receive an actual OTP code via SMS
3. Enter the received code to authenticate
4. Note: SMS sending may have quota limits

## Phone Number Format

- Must use **E.164 format**: `+[country code][number]`
- Examples:
  - India: `+911234567890`
  - US: `+11234567890`
  - UK: `+441234567890`

## reCAPTCHA Verification

The app uses `FirebaseRecaptchaVerifierModal` with:
- **Invisible verification**: `attemptInvisibleVerification={true}`
- Automatic reCAPTCHA handling
- No user interaction required in most cases
- May show reCAPTCHA challenge if needed

## Common Errors

### "Security verification not initialized"
- **Cause**: reCAPTCHA modal not loaded
- **Solution**: Restart the app, wait a moment before sending OTP

### "Failed to initialize reCAPTCHA Enterprise config"
- **Cause**: Normal warning, falls back to reCAPTCHA v2
- **Solution**: Ignore - the app continues to work correctly

### "invalid-phone-number"
- **Cause**: Phone number not in E.164 format
- **Solution**: Ensure number starts with `+` and country code

### "quota-exceeded"
- **Cause**: Too many SMS sent
- **Solution**: Use test phone numbers or wait before retrying

### "captcha-check-failed"
- **Cause**: reCAPTCHA verification failed
- **Solution**: Try again or restart the app

## Current Implementation

✅ Works with **Expo Go**
✅ Uses `expo-firebase-recaptcha` for verification
✅ Supports both test numbers and real SMS
✅ Invisible reCAPTCHA verification
✅ Automatic navigation after successful authentication
✅ Comprehensive error handling

## Dependencies

- `firebase`: ^12.8.0 (Firebase Web SDK)
- `expo-firebase-recaptcha`: Latest version
- Firebase Phone Authentication enabled in console
