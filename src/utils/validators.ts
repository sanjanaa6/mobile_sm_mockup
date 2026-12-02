/**
 * Validation utility functions
 */

/**
 * Validate email format
 */
export function validateEmail(email: string): { isValid: boolean; error?: string } {
  const trimmedEmail = email.trim();
  
  if (!trimmedEmail) {
    return { isValid: false, error: 'Email is required' };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(trimmedEmail)) {
    return { isValid: false, error: 'Invalid email format' };
  }
  
  return { isValid: true };
}

/**
 * Validate password strength
 */
export function validatePassword(password: string): { isValid: boolean; error?: string } {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }
  
  if (password.length < 6) {
    return { isValid: false, error: 'Password must be at least 6 characters' };
  }
  
  return { isValid: true };
}

/**
 * Validate that passwords match
 */
export function validatePasswordMatch(
  password: string,
  confirmPassword: string
): { isValid: boolean; error?: string } {
  if (password !== confirmPassword) {
    return { isValid: false, error: 'Passwords do not match' };
  }
  
  return { isValid: true };
}

/**
 * Validate phone number (E.164 style: +country code + number, 10–15 digits total)
 */
export function validatePhone(phone: string): { isValid: boolean; error?: string } {
  const trimmed = phone.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Phone number is required' };
  }
  // Must start with + and contain only digits after
  if (!trimmed.startsWith('+')) {
    return { isValid: false, error: 'Phone number must start with + (e.g., +91XXXXXXXXXX)' };
  }
  const digitsOnly = trimmed.slice(1).replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return { isValid: false, error: 'Enter a valid phone number (10–15 digits after +)' };
  }
  if (digitsOnly !== trimmed.slice(1)) {
    return { isValid: false, error: 'Phone number can only contain + and digits' };
  }
  return { isValid: true };
}

/**
 * Validate OTP (6 digits)
 */
export function validateOtp(otp: string): { isValid: boolean; error?: string } {
  const trimmed = otp.trim();
  if (!trimmed) {
    return { isValid: false, error: 'Enter the 6-digit code' };
  }
  if (!/^\d{6}$/.test(trimmed)) {
    return { isValid: false, error: 'Code must be 6 digits' };
  }
  return { isValid: true };
}

/**
 * Validate display name
 */
export function validateDisplayName(name: string): { isValid: boolean; error?: string } {
  const trimmedName = name.trim();
  
  if (!trimmedName) {
    return { isValid: false, error: 'Name is required' };
  }
  
  if (trimmedName.length < 2) {
    return { isValid: false, error: 'Name must be at least 2 characters' };
  }
  
  return { isValid: true };
}

/**
 * Validate login form
 */
export function validateLoginForm(
  email: string,
  password: string
): { isValid: boolean; errors: { email?: string; password?: string } } {
  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password);
  
  const errors: { email?: string; password?: string } = {};
  
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error;
  }
  
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error;
  }
  
  return {
    isValid: emailValidation.isValid && passwordValidation.isValid,
    errors,
  };
}

/**
 * Validate signup form
 */
export function validateSignupForm(
  email: string,
  password: string,
  confirmPassword: string,
  displayName: string
): {
  isValid: boolean;
  errors: {
    email?: string;
    password?: string;
    confirmPassword?: string;
    displayName?: string;
  };
} {
  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password);
  const passwordMatchValidation = validatePasswordMatch(password, confirmPassword);
  const nameValidation = validateDisplayName(displayName);
  
  const errors: {
    email?: string;
    password?: string;
    confirmPassword?: string;
    displayName?: string;
  } = {};
  
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error;
  }
  
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error;
  }
  
  if (!passwordMatchValidation.isValid) {
    errors.confirmPassword = passwordMatchValidation.error;
  }
  
  if (!nameValidation.isValid) {
    errors.displayName = nameValidation.error;
  }
  
  return {
    isValid:
      emailValidation.isValid &&
      passwordValidation.isValid &&
      passwordMatchValidation.isValid &&
      nameValidation.isValid,
    errors,
  };
}
