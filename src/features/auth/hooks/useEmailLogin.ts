import { useAuth } from '@/hooks/useAuth';
import { validateEmail, validatePassword } from '@/utils/validators';
import { useState } from 'react';
import { Alert } from 'react-native';

interface EmailLoginState {
  email: string;
  password: string;
  errors: {
    email?: string;
    password?: string;
  };
  isLoading: boolean;
}

interface EmailLoginActions {
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  clearError: (field: 'email' | 'password') => void;
  handleLogin: () => Promise<void>;
}

export function useEmailLogin(): EmailLoginState & EmailLoginActions {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<EmailLoginState['errors']>({});
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();

  const clearError = (field: 'email' | 'password') => {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleLogin = async () => {
    // Clear previous errors
    setErrors({});

    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      setErrors((prev) => ({ ...prev, email: emailValidation.error }));
      return;
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      setErrors((prev) => ({ ...prev, password: passwordValidation.error }));
      return;
    }

    setIsLoading(true);
    try {
      await login(email, password);
      // Auth state will be updated by useAuthListener, navigation handled automatically
    } catch (error: any) {
      console.error('Login Error:', error);
      const errorMessage = error.message || 'Failed to sign in';
      Alert.alert('Login Failed', errorMessage);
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
