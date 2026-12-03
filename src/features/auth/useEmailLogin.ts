import { loginWithEmail } from '@/store/authStore';
import { validateEmail, validatePassword } from '@/utils/validators';
import { useState } from 'react';

interface EmailLoginErrors {
  email?: string;
  password?: string;
  form?: string;
}

export function useEmailLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<EmailLoginErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  const clearError = (field: keyof EmailLoginErrors) => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleLogin = async () => {
    setErrors({});

    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setErrors({ email: emailValidation.error });
      return;
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      setErrors({ password: passwordValidation.error });
      return;
    }

    setIsLoading(true);
    try {
      await loginWithEmail(email, password);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to sign in';
      setErrors({ form: message });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    email,
    password,
    errors,
    isLoading,
    setEmail,
    setPassword,
    clearError,
    handleLogin,
  };
}
