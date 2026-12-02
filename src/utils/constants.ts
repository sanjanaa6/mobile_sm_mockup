/**
 * App-wide constants
 */

export const APP_NAME = 'ServiceMetrik';

export const STORAGE_KEYS = {
  AUTH_TOKEN: '@servicemetrik/auth_token',
  USER_DATA: '@servicemetrik/user_data',
  THEME: '@servicemetrik/theme',
  ONBOARDING_COMPLETE: '@servicemetrik/onboarding_complete',
} as const;

export const ROUTES = {
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/(tabs)/dashboard',
  LEADERBOARD: '/(tabs)/leaderboard',
  PROFILE: '/(tabs)/profile',
  VEHICLE_DETAILS: '/vehicle-details',
} as const;

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Session expired. Please login again.',
  SERVER_ERROR: 'Something went wrong. Please try again.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
} as const;
