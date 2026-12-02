/**
 * User and multi-role authentication types for mobile mockup
 */

export type MobileRoleKey =
  | 'SuperAdmin'
  | 'Service Advisor'
  | 'Primary PIC'
  | 'Secondary PIC'
  | 'Branch PIC'
  | 'Team Lead'
  | 'Accounts Executive'
  | 'Module Manager';

export interface User {
  uid: string;
  userId: number;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
  role: MobileRoleKey;
  roleTitle: string;
  empId: string;
  phoneNumber: string;
  branchId: number;
  branchName: string;
  submoduleId?: number;
  submoduleName?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials extends LoginCredentials {
  displayName: string;
  confirmPassword: string;
}
