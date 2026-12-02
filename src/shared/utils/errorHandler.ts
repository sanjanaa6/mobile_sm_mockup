import { AxiosError } from 'axios';
import { Alert } from 'react-native';

/**
 * Error types for classification
 */
export enum ErrorType {
  NETWORK = 'NETWORK',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
  SERVER = 'SERVER',
  VALIDATION = 'VALIDATION',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Classified error with user-friendly message
 */
export interface ClassifiedError {
  type: ErrorType;
  message: string;
  originalError: Error;
  statusCode?: number;
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (!error) return false;
  
  const err = error as AxiosError;
  return (
    err.code === 'ECONNABORTED' ||
    err.code === 'ENOTFOUND' ||
    err.code === 'ENETUNREACH' ||
    err.message === 'Network Error' ||
    !err.response
  );
}

/**
 * Check if error is an authentication error
 */
export function isAuthError(error: unknown): boolean {
  const err = error as AxiosError;
  return err.response?.status === 401 || err.response?.status === 403;
}

/**
 * Classify error and return user-friendly message
 */
export function classifyError(error: unknown): ClassifiedError {
  // Handle null/undefined
  if (!error) {
    return {
      type: ErrorType.UNKNOWN,
      message: 'An unknown error occurred',
      originalError: new Error('Unknown error'),
    };
  }

  // Convert to Error object
  const err = error instanceof Error ? error : new Error(String(error));

  // Handle Axios errors
  if ((error as AxiosError).isAxiosError) {
    const axiosError = error as AxiosError;

    // Network errors
    if (isNetworkError(axiosError)) {
      return {
        type: ErrorType.NETWORK,
        message: 'Unable to connect to the server. Please check your internet connection.',
        originalError: err,
      };
    }

    // Timeout errors
    if (axiosError.code === 'ECONNABORTED') {
      return {
        type: ErrorType.TIMEOUT,
        message: 'Request timed out. Please try again.',
        originalError: err,
        statusCode: axiosError.response?.status,
      };
    }

    // HTTP status-based classification
    const status = axiosError.response?.status;

    if (status === 401) {
      return {
        type: ErrorType.UNAUTHORIZED,
        message: 'Your session has expired. Please log in again.',
        originalError: err,
        statusCode: status,
      };
    }

    if (status === 403) {
      return {
        type: ErrorType.FORBIDDEN,
        message: "You don't have permission to access this resource.",
        originalError: err,
        statusCode: status,
      };
    }

    if (status === 404) {
      return {
        type: ErrorType.NOT_FOUND,
        message: 'The requested resource was not found.',
        originalError: err,
        statusCode: status,
      };
    }

    if (status === 422) {
      // Validation error - try to extract message from response
      const responseData = axiosError.response?.data as any;
      const validationMessage =
        responseData?.message ||
        responseData?.error ||
        'Please check your input and try again.';

      return {
        type: ErrorType.VALIDATION,
        message: validationMessage,
        originalError: err,
        statusCode: status,
      };
    }

    if (status && status >= 500) {
      return {
        type: ErrorType.SERVER,
        message: 'Server error. Please try again later.',
        originalError: err,
        statusCode: status,
      };
    }

    // Other HTTP errors
    if (status && status >= 400) {
      const responseData = axiosError.response?.data as any;
      const errorMessage =
        responseData?.message ||
        responseData?.error ||
        'Something went wrong. Please try again.';

      return {
        type: ErrorType.UNKNOWN,
        message: errorMessage,
        originalError: err,
        statusCode: status,
      };
    }
  }

  // Generic error
  return {
    type: ErrorType.UNKNOWN,
    message: err.message || 'An unexpected error occurred. Please try again.',
    originalError: err,
  };
}

/**
 * Handle error with user feedback
 * @param error - The error to handle
 * @param onRetry - Optional retry callback
 * @param customMessage - Optional custom error message
 */
export function handleError(
  error: unknown,
  onRetry?: () => void,
  customMessage?: string
): void {
  const classified = classifyError(error);
  const message = customMessage || classified.message;

  // Log error for debugging
  console.error('[ErrorHandler]', {
    type: classified.type,
    statusCode: classified.statusCode,
    message: classified.message,
    error: classified.originalError,
  });

  // TODO: Send to error logging service (e.g., Sentry, Firebase Crashlytics)
  // Example: logErrorToService(classified);

  // Show user-friendly alert
  if (onRetry) {
    Alert.alert(
      'Error',
      message,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Retry',
          onPress: onRetry,
        },
      ],
      { cancelable: true }
    );
  } else {
    Alert.alert('Error', message, [{ text: 'OK' }], { cancelable: true });
  }
}

/**
 * Handle error silently (log only, no user feedback)
 */
export function handleErrorSilently(error: unknown): ClassifiedError {
  const classified = classifyError(error);

  console.error('[ErrorHandler] Silent error:', {
    type: classified.type,
    statusCode: classified.statusCode,
    message: classified.message,
    error: classified.originalError,
  });

  // TODO: Send to error logging service
  // Example: logErrorToService(classified);

  return classified;
}

/**
 * Get error message from error object
 */
export function getErrorMessage(error: unknown): string {
  return classifyError(error).message;
}
