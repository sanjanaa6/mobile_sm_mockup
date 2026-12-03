/**
 * Complete SuperAdmin In-Memory Store for mobile_mockup (zero localStorage).
 * Mirrors entities, policies, capability gates, and mutation side-effects
 * from service_metrik_fe_admin.
 */
import { useSyncExternalStore } from 'react';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, type DemoAccount, type OnboardingPolicyKind, type SystemRole } from '@/data/demoAccounts';

export type SubmoduleName =
  | 'Insurance'
  | 'Dent'
  | 'Extended Warranty'
  | 'Battery'
  | 'FC'
  | 'Emission';

export type LeadStatusKey =
  | 'Qualified'
  | 'Follow Up'
  | 'Confirmed'
  | 'Converted'
  | 'Out of Reach'
  | 'Lead Lost'
  | 'Closed'
  | 'Cold';

export type DatePreset = 'today' | '7d' | 'month' | 'last_month';
export type RecommendationFilter = 'all' | 'Live' | 'Backdated';

export interface SubmoduleDef {
  id: number;
  name: SubmoduleName;
  moduleName: 'ClickPolicy' | 'ClickDent' | 'VAS';
}

export interface BranchRecord {
  id: number;
  name: string;
  submodules: { submoduleId: number; name: SubmoduleName; potentialRevenue: number }[];
  generatedRevenue: number;
  qualifiedLeads: number;
  convertedLeads: number;
}

export interface LeadHistoryEntry {
  id: string;
  at: string;
  actor: string;
  summary: string;
}

export interface LeadRecord {
  id: number;
  registrationNumber: string;
  make: string;
  model: string;
  color: string;
  fuelType: string;
  vin: string;
  registeredDate: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  branchId: number;
  branchName: string;
  submodule: SubmoduleName;
  recommendationType: 'Live' | 'Backdated';
  status: LeadStatusKey;
  purposeOfVisit: string;
  createdBy: string;
  createdByRole: 'SA' | 'BSA' | 'AI';
  assignedPic: string | null;
  potentialRevenue: number;
  revenueGenerated: number | null;
  followUpDate: string | null;
  updateReason: string | null;
  notes: string;
  createdAt: string;
  submoduleDetails: Record<string, string>;
  history: LeadHistoryEntry[];
}

export interface SavedLeadView {
  id: string;
  name: string;
  status: LeadStatusKey | '';
  submodule: SubmoduleName | '';
  recommendation: RecommendationFilter;
}

export interface OrgUserRecord {
  userId: number;
  empId: string;
  name: string;
  email: string;
  phone: string;
  roleId: number;
  roleName: string;
  systemRole: SystemRole;
  additionalRoles: string[];
  branchIds: number[];
  submodules: SubmoduleName[];
  reportingToName: string | null;
  isActive: boolean;
}

export interface RoleConfigRecord {
  id: number;
  name: string;
  systemRole: SystemRole;
  source: 'system' | 'explicit' | 'legacy';
  locked: boolean;
  platforms: ('web' | 'mobile')[];
  webScreens: string[];
  mobileScreens: string[];
  permissions: string[];
  policyKind: OnboardingPolicyKind;
  branchSelection: 'organization' | 'multiple' | 'single';
  submoduleSelection: 'all' | 'multiple' | 'fixed' | 'none';
  reportingPolicy: 'none' | 'caller' | 'module_manager' | 'team_lead';
  onboardScope: 'none' | 'own' | 'organization';
  contactEditScope: 'none' | 'own' | 'organization';
}

export interface IncentivePlanRecord {
  id: string;
  version: string;
  effectiveFrom: string;
  status: 'active' | 'scheduled' | 'archived';
  note: string;
  rates: { roleName: string; submodule: SubmoduleName; amount: number }[];
}

export interface IncentiveSwitchRecord {
  id: string;
  branchId: number;
  branchName: string;
  submodule: SubmoduleName;
  enabled: boolean;
}

export type PayoutStatusKey =
  | 'to_be_paid'
  | 'requested'
  | 'approved'
  | 'payment_waiting'
  | 'paid'
  | 'rejected';

export interface PayoutPersonRecord {
  userId: number;
  empId: string;
  name: string;
  roleType: 'SA' | 'BSA';
  branchName: string;
  qualifiedCount: number;
  amount: number;
  status: PayoutStatusKey;
  utrNumber: string | null;
  note: string | null;
  updatedAt: string;
  breakdown: { submodule: SubmoduleName; count: number; amount: number }[];
}

export interface PreparedRunRecord {
  id: string;
  periodFrom: string;
  periodTo: string;
  eligibleUsers: number;
  eligibleLeads: number;
  eligibleAmount: number;
}

export interface LeadRuleRecord {
  key: 'duplicate_window_days' | 'hot_window_days' | 'live_window_days';
  label: string;
  help: string;
  defaultDays: number;
  overrides: { id: string; scopeLabel: string; days: number }[];
  history: { id: string; at: string; summary: string }[];
}

export interface AuditLogRecord {
  id: string;
  at: string;
  actor: string;
  category: 'payout' | 'file' | 'config' | 'access';
  summary: string;
}

export interface PurposeOfVisitRecord {
  id: number;
  reason: string;
  visibleTo: 'Both' | 'SA' | 'BSA';
  isActive: boolean;
}

export const ALL_SUBMODULES: SubmoduleDef[] = [
  { id: 2, name: 'Insurance', moduleName: 'ClickPolicy' },
  { id: 1, name: 'Dent', moduleName: 'ClickDent' },
  { id: 9, name: 'Extended Warranty', moduleName: 'VAS' },
  { id: 10, name: 'Battery', moduleName: 'VAS' },
  { id: 4, name: 'FC', moduleName: 'ClickPolicy' },
  { id: 3, name: 'Emission', moduleName: 'ClickPolicy' },
];

export const ALL_WEB_SCREENS = [
  'dashboard',
  'analytics',
  'leads',
  'onboarding',
  'role-management',
  'incentive-config',
  'incentive-payouts',
  'incentive-reports',
  'audit-log',
  'lead-rules',
] as const;

export const ALL_MOBILE_SCREENS = [
  'mobile.dashboard',
  'mobile.leaderboard',
  'mobile.profile',
  'mobile.incentives',
] as const;

export const ALL_CAPABILITY_PERMS = [
  'analytics.read',
  'leads.read',
  'leads.assign',
  'leads.update',
  'users.read',
  'users.manage',
  'roles.manage',
  'incentives.config.manage',
  'incentives.payouts.submit',
  'incentives.payouts.decide',
  'incentives.payouts.export',
  'incentives.payouts.settle',
  'incentives.payouts.self-approve',
  'incentives.reports.read',
] as const;

const defaultBranchSubs = (scale: number) =>
  ALL_SUBMODULES.map((s, idx) => ({
    submoduleId: s.id,
    name: s.name,
    potentialRevenue: Math.round((220000 - idx * 24000) * scale),
  }));

interface SuperAdminState {
  branches: BranchRecord[];
  leads: LeadRecord[];
  savedViews: SavedLeadView[];
  users: OrgUserRecord[];
  roles: RoleConfigRecord[];
  incentivePlans: IncentivePlanRecord[];
  incentiveSwitches: IncentiveSwitchRecord[];
  payoutSchedule: { frequency: 'Monthly' | 'Bi-Weekly'; cutoffDay: number; autoPrepare: boolean };
  preparedRuns: PreparedRunRecord[];
  payoutPeople: PayoutPersonRecord[];
  leadRules: LeadRuleRecord[];
  auditLogs: AuditLogRecord[];
  purposeOfVisits: PurposeOfVisitRecord[];
}

let seq = 600;

const initialBranches: BranchRecord[] = [
  { id: 1, name: 'Nandi Toyota Hosur Road', submodules: defaultBranchSubs(1.15), generatedRevenue: 649000, qualifiedLeads: 73, convertedLeads: 40 },
  { id: 20, name: 'Nandi Toyota Whitefield', submodules: defaultBranchSubs(0.95), generatedRevenue: 512000, qualifiedLeads: 58, convertedLeads: 31 },
  { id: 21, name: 'Nandi Toyota Bommanahalli', submodules: defaultBranchSubs(0.8), generatedRevenue: 418000, qualifiedLeads: 47, convertedLeads: 25 },
  { id: 23, name: 'Nandi Toyota Kanakapura Road', submodules: defaultBranchSubs(0.7), generatedRevenue: 334000, qualifiedLeads: 39, convertedLeads: 19 },
  { id: 24, name: 'Nandi Toyota Banaswadi', submodules: defaultBranchSubs(0.62), generatedRevenue: 289000, qualifiedLeads: 34, convertedLeads: 17 },
  { id: 30, name: 'BG Road', submodules: defaultBranchSubs(0.54), generatedRevenue: 245000, qualifiedLeads: 29, convertedLeads: 14 },
  { id: 31, name: 'KR Road', submodules: defaultBranchSubs(0.48), generatedRevenue: 218000, qualifiedLeads: 26, convertedLeads: 13 },
];

const initialRoles: RoleConfigRecord[] = [
  {
    id: 1,
    name: 'SuperAdmin',
    systemRole: 'Admin',
    source: 'system',
    locked: true,
    platforms: ['web', 'mobile'],
    webScreens: [...ALL_WEB_SCREENS],
    mobileScreens: [...ALL_MOBILE_SCREENS],
    permissions: [...ALL_CAPABILITY_PERMS],
    policyKind: 'superadmin',
    branchSelection: 'organization',
    submoduleSelection: 'all',
    reportingPolicy: 'none',
    onboardScope: 'organization',
    contactEditScope: 'organization',
  },
  {
    id: 15,
    name: 'Accounts Executive',
    systemRole: 'Finance',
    source: 'explicit',
    locked: false,
    platforms: ['web'],
    webScreens: ['incentive-config', 'incentive-payouts', 'incentive-reports'],
    mobileScreens: [],
    permissions: ['incentives.config.manage', 'incentives.payouts.submit', 'incentives.payouts.export', 'incentives.payouts.settle', 'incentives.reports.read', 'users.read'],
    policyKind: 'generic',
    branchSelection: 'organization',
    submoduleSelection: 'none',
    reportingPolicy: 'none',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 16,
    name: 'Team Lead',
    systemRole: 'Team Lead',
    source: 'explicit',
    locked: false,
    platforms: ['web'],
    webScreens: ['dashboard', 'leads'],
    mobileScreens: [],
    permissions: ['analytics.read', 'leads.read', 'users.read'],
    policyKind: 'generic',
    branchSelection: 'single',
    submoduleSelection: 'none',
    reportingPolicy: 'none',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 14,
    name: 'Service Advisor',
    systemRole: 'Service Advisor',
    source: 'legacy',
    locked: false,
    platforms: ['mobile'],
    webScreens: [],
    mobileScreens: ['mobile.dashboard', 'mobile.leaderboard', 'mobile.profile', 'mobile.incentives'],
    permissions: ['leads.update'],
    policyKind: 'service_advisor',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'team_lead',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 2,
    name: 'Insurance Module Manager',
    systemRole: 'Manager',
    source: 'explicit',
    locked: false,
    platforms: ['web'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: [],
    permissions: ['analytics.read', 'leads.read', 'leads.update', 'users.read', 'users.manage'],
    policyKind: 'module_manager',
    branchSelection: 'organization',
    submoduleSelection: 'fixed',
    reportingPolicy: 'caller',
    onboardScope: 'own',
    contactEditScope: 'own',
  },
  {
    id: 3,
    name: 'Dent Module Manager',
    systemRole: 'Manager',
    source: 'explicit',
    locked: false,
    platforms: ['web'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: [],
    permissions: ['analytics.read', 'leads.read', 'leads.update', 'users.read', 'users.manage'],
    policyKind: 'module_manager',
    branchSelection: 'organization',
    submoduleSelection: 'fixed',
    reportingPolicy: 'caller',
    onboardScope: 'own',
    contactEditScope: 'own',
  },
  {
    id: 4,
    name: 'Emission Module Manager',
    systemRole: 'Manager',
    source: 'explicit',
    locked: false,
    platforms: ['web'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: [],
    permissions: ['analytics.read', 'leads.read', 'leads.update', 'users.read', 'users.manage'],
    policyKind: 'module_manager',
    branchSelection: 'organization',
    submoduleSelection: 'fixed',
    reportingPolicy: 'caller',
    onboardScope: 'own',
    contactEditScope: 'own',
  },
  {
    id: 5,
    name: 'FC Module Manager',
    systemRole: 'Manager',
    source: 'explicit',
    locked: false,
    platforms: ['web'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: [],
    permissions: ['analytics.read', 'leads.read', 'leads.update', 'users.read', 'users.manage'],
    policyKind: 'module_manager',
    branchSelection: 'organization',
    submoduleSelection: 'fixed',
    reportingPolicy: 'caller',
    onboardScope: 'own',
    contactEditScope: 'own',
  },
  {
    id: 6,
    name: 'Insurance Primary PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: ['mobile.dashboard', 'mobile.leaderboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.assign', 'leads.update', 'users.read'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 7,
    name: 'Insurance Secondary PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'leads'],
    mobileScreens: ['mobile.dashboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.update'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 8,
    name: 'Insurance Branch PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'leads'],
    mobileScreens: ['mobile.dashboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.assign', 'leads.update'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 9,
    name: 'Dent Primary PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: ['mobile.dashboard', 'mobile.leaderboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.assign', 'leads.update'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 10,
    name: 'Dent Secondary PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'leads'],
    mobileScreens: ['mobile.dashboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.update'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 11,
    name: 'Extended Warranty Primary PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: ['mobile.dashboard', 'mobile.leaderboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.assign', 'leads.update'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 12,
    name: 'Battery Primary PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: ['mobile.dashboard', 'mobile.leaderboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.assign', 'leads.update'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 13,
    name: 'Emission Primary PIC',
    systemRole: 'PIC',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: ['dashboard', 'analytics', 'leads', 'onboarding'],
    mobileScreens: ['mobile.dashboard', 'mobile.leaderboard', 'mobile.profile'],
    permissions: ['analytics.read', 'leads.read', 'leads.assign', 'leads.update'],
    policyKind: 'pic',
    branchSelection: 'single',
    submoduleSelection: 'fixed',
    reportingPolicy: 'module_manager',
    onboardScope: 'none',
    contactEditScope: 'none',
  },
  {
    id: 17,
    name: 'Branch Admin',
    systemRole: 'Admin',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: [...ALL_WEB_SCREENS],
    mobileScreens: [...ALL_MOBILE_SCREENS],
    permissions: [...ALL_CAPABILITY_PERMS],
    policyKind: 'branch_admin',
    branchSelection: 'multiple',
    submoduleSelection: 'multiple',
    reportingPolicy: 'none',
    onboardScope: 'own',
    contactEditScope: 'own',
  },
  {
    id: 18,
    name: 'Single Branch Admin',
    systemRole: 'Admin',
    source: 'explicit',
    locked: false,
    platforms: ['web', 'mobile'],
    webScreens: [...ALL_WEB_SCREENS],
    mobileScreens: [...ALL_MOBILE_SCREENS],
    permissions: [...ALL_CAPABILITY_PERMS],
    policyKind: 'branch_admin',
    branchSelection: 'single',
    submoduleSelection: 'all',
    reportingPolicy: 'none',
    onboardScope: 'own',
    contactEditScope: 'own',
  },
];

const initialUsers: OrgUserRecord[] = DEMO_ACCOUNTS.map((acc) => ({
  userId: acc.id,
  empId: acc.empId,
  name: acc.name,
  email: acc.email,
  phone: `+9198450${String(acc.id).padStart(5, '0')}`,
  roleId: initialRoles.find((r) => r.name === acc.roleName)?.id ?? 6,
  roleName: acc.roleName,
  systemRole: acc.systemRole,
  additionalRoles: [],
  branchIds: acc.branchIds
    ? acc.branchIds
    : acc.branchScope.includes('All')
      ? [1, 20, 21, 23, 24, 30, 31]
      : acc.branchScope.includes('Whitefield')
        ? [20]
        : [1],
  submodules: acc.submodules
    ? (acc.submodules as SubmoduleName[])
    : acc.submoduleName
      ? [acc.submoduleName as SubmoduleName]
      : ['Insurance', 'Dent', 'Extended Warranty', 'Battery', 'FC', 'Emission'],
  reportingToName: acc.systemRole === 'Service Advisor' ? 'Aravind Menon' : acc.systemRole === 'PIC' ? 'Ravi' : null,
  isActive: true,
}));

const initialLeads: LeadRecord[] = [
  {
    id: 1001,
    registrationNumber: 'KA01MN4821',
    make: 'Toyota',
    model: 'Innova Hycross',
    color: 'Platinum White',
    fuelType: 'Hybrid',
    vin: 'MBJ501900123',
    registeredDate: '2023-03-14',
    customerName: 'Raghavendra Rao',
    customerPhone: '+919845123456',
    customerEmail: 'raghavendra.r@gmail.com',
    branchId: 1,
    branchName: 'Nandi Toyota Hosur Road',
    submodule: 'Insurance',
    recommendationType: 'Live',
    status: 'Qualified',
    purposeOfVisit: 'Periodic Maintenance Service',
    createdBy: 'Darshan V L',
    createdByRole: 'SA',
    assignedPic: 'Nithya J N',
    potentialRevenue: 24500,
    revenueGenerated: null,
    followUpDate: '2026-12-06',
    updateReason: null,
    notes: 'Policy expiring in 12 days; customer requested zero-dep quote.',
    createdAt: 'Today, 09:40 AM',
    submoduleDetails: {
      Provider: 'ICICI Lombard',
      'First Party Expiry': '2026-12-20',
      'Third Party Expiry': '2027-03-14',
      'Insurance Protect': 'Yes',
    },
    history: [
      { id: 'h1', at: 'Today, 09:45 AM', actor: 'Pallavi', summary: 'Assigned Secondary PIC Nithya J N' },
      { id: 'h2', at: 'Today, 09:40 AM', actor: 'Darshan V L', summary: 'Captured Live Insurance lead (Qualified)' },
    ],
  },
  {
    id: 1002,
    registrationNumber: 'KA03AB7719',
    make: 'Toyota',
    model: 'Fortuner',
    color: 'Attitude Black',
    fuelType: 'Diesel',
    vin: 'MBJ502771290',
    registeredDate: '2022-07-11',
    customerName: 'Meenakshi Iyer',
    customerPhone: '+919880445566',
    customerEmail: 'meenakshi.iyer@yahoo.com',
    branchId: 1,
    branchName: 'Nandi Toyota Hosur Road',
    submodule: 'Dent',
    recommendationType: 'Live',
    status: 'Converted',
    purposeOfVisit: 'Body & Paint Repair',
    createdBy: 'Darshan V L',
    createdByRole: 'SA',
    assignedPic: 'Madhu K',
    potentialRevenue: 36000,
    revenueGenerated: 34500,
    followUpDate: null,
    updateReason: 'Approved estimate on bay inspection',
    notes: 'Rear bumper scratch + right fender dent repaired & billed.',
    createdAt: 'Yesterday, 03:20 PM',
    submoduleDetails: {
      'Damage Panels': 'Rear Bumper, Right Fender',
      'Images Captured': '4 Angles',
      'Estimate Amount': '₹34,500',
    },
    history: [
      { id: 'h3', at: 'Today, 10:15 AM', actor: 'Sunil S P', summary: 'Marked Converted with ₹34,500 revenue' },
      { id: 'h4', at: 'Yesterday, 03:20 PM', actor: 'Darshan V L', summary: 'Uploaded 4 damage photos at check-in' },
    ],
  },
  {
    id: 1003,
    registrationNumber: 'KA05CD2190',
    make: 'Toyota',
    model: 'Urban Cruiser Hyryder',
    color: 'Gaming Grey',
    fuelType: 'Hybrid',
    vin: 'MBJ503112209',
    registeredDate: '2024-01-19',
    customerName: 'Arjun Menon',
    customerPhone: '+919900112233',
    customerEmail: 'arjun.m@outlook.com',
    branchId: 21,
    branchName: 'Nandi Toyota Bommanahalli',
    submodule: 'Battery',
    recommendationType: 'Live',
    status: 'Follow Up',
    purposeOfVisit: 'General Checkup',
    createdBy: 'Suresh S',
    createdByRole: 'SA',
    assignedPic: 'Vineesh',
    potentialRevenue: 11500,
    revenueGenerated: null,
    followUpDate: '2026-12-08',
    updateReason: 'Customer reviewing replacement quote',
    notes: 'Battery CCA health at 58%; shared Amaron DIN60 quote.',
    createdAt: 'Yesterday, 11:10 AM',
    submoduleDetails: {
      'Current Voltage': '11.9 V',
      'Health Status': '58% (Replace Soon)',
      Brand: 'Toyota Genuine / Amaron',
    },
    history: [
      { id: 'h5', at: 'Yesterday, 04:00 PM', actor: 'Vineesh', summary: 'Status moved to Follow Up (call Dec 8)' },
    ],
  },
  {
    id: 1004,
    registrationNumber: 'KA02EF9088',
    make: 'Toyota',
    model: 'Glanza',
    color: 'Sportin Red',
    fuelType: 'Petrol',
    vin: 'MBJ504998811',
    registeredDate: '2021-11-05',
    customerName: 'Sneha Kulkarni',
    customerPhone: '+919845998877',
    customerEmail: 'sneha.k@gmail.com',
    branchId: 20,
    branchName: 'Nandi Toyota Whitefield',
    submodule: 'Extended Warranty',
    recommendationType: 'Backdated',
    status: 'Confirmed',
    purposeOfVisit: 'Periodic Maintenance Service',
    createdBy: 'Manjunath M',
    createdByRole: 'BSA',
    assignedPic: 'Gunashree',
    potentialRevenue: 15800,
    revenueGenerated: null,
    followUpDate: null,
    updateReason: 'Customer agreed to 5th year EW',
    notes: '5th year Extended Warranty confirmed; invoice pending.',
    createdAt: '2 days ago',
    submoduleDetails: {
      'Package Tier': '5th Year / 1,20,000 km',
      'Warranty Expiry': '2026-12-30',
      Eligibility: 'Eligible (Verified)',
    },
    history: [
      { id: 'h6', at: 'Yesterday, 01:05 PM', actor: 'Gunashree', summary: 'Confirmed Extended Warranty package' },
    ],
  },
  {
    id: 1005,
    registrationNumber: 'KA04GH5512',
    make: 'Toyota',
    model: 'Innova Crysta',
    color: 'Silver Metallic',
    fuelType: 'Diesel',
    vin: 'MBJ505441122',
    registeredDate: '2020-02-22',
    customerName: 'Vikram Deshmukh',
    customerPhone: '+919740112244',
    customerEmail: 'vikram.d@gmail.com',
    branchId: 20,
    branchName: 'Nandi Toyota Whitefield',
    submodule: 'Insurance',
    recommendationType: 'Backdated',
    status: 'Out of Reach',
    purposeOfVisit: 'Periodic Maintenance Service',
    createdBy: 'Swasthika',
    createdByRole: 'AI',
    assignedPic: 'Nithya J N',
    potentialRevenue: 28000,
    revenueGenerated: null,
    followUpDate: '2026-12-05',
    updateReason: 'Call unanswered x2',
    notes: 'Lapsed policy; schedule evening retry.',
    createdAt: '3 days ago',
    submoduleDetails: {
      Provider: 'HDFC Ergo',
      'First Party Expiry': '2026-11-28 (Expired)',
      'Insurance Protect': 'No',
    },
    history: [
      { id: 'h7', at: 'Yesterday, 05:30 PM', actor: 'Nithya J N', summary: 'Marked Out of Reach after 2 attempts' },
    ],
  },
  {
    id: 1006,
    registrationNumber: 'KA01XY3412',
    make: 'Toyota',
    model: 'Rumion',
    color: 'Spunky Blue',
    fuelType: 'Petrol',
    vin: 'MBJ506332211',
    registeredDate: '2023-08-09',
    customerName: 'Ananya Shetty',
    customerPhone: '+919980112299',
    customerEmail: 'ananya.shetty@gmail.com',
    branchId: 1,
    branchName: 'Nandi Toyota Hosur Road',
    submodule: 'Emission',
    recommendationType: 'Live',
    status: 'Lead Lost',
    purposeOfVisit: 'Express Service',
    createdBy: 'Darshan V L',
    createdByRole: 'SA',
    assignedPic: 'Archana',
    potentialRevenue: 1800,
    revenueGenerated: null,
    followUpDate: null,
    updateReason: 'Done externally earlier',
    notes: 'Customer already completed PUC certificate outside.',
    createdAt: '4 days ago',
    submoduleDetails: {
      'PUC Expiry': '2027-02-10',
      'Fuel Norm': 'BS6',
    },
    history: [
      { id: 'h8', at: '3 days ago', actor: 'Archana', summary: 'Marked Lead Lost (completed outside)' },
    ],
  },
  {
    id: 1007,
    registrationNumber: 'KA03WF1108',
    make: 'Toyota',
    model: 'Innova Crysta',
    color: 'Super White',
    fuelType: 'Diesel',
    vin: 'MBJ507119900',
    registeredDate: '2022-04-10',
    customerName: 'Prakash Hegde',
    customerPhone: '+919845221100',
    customerEmail: 'prakash.hegde@gmail.com',
    branchId: 20,
    branchName: 'Nandi Toyota Whitefield',
    submodule: 'Dent',
    recommendationType: 'Live',
    status: 'Converted',
    purposeOfVisit: 'Body & Paint Repair',
    createdBy: 'Darshan V L',
    createdByRole: 'SA',
    assignedPic: 'Madhu K',
    potentialRevenue: 26500,
    revenueGenerated: 25200,
    followUpDate: null,
    updateReason: 'Full door panel repaint billed',
    notes: 'Left rear door denting + painting completed at Whitefield bodyshop.',
    createdAt: 'Today, 08:30 AM',
    submoduleDetails: {
      'Damage Panels': 'Left Rear Door, Quarter Panel',
      'Images Captured': '5 Angles',
      'Estimate Amount': '₹25,200',
    },
    history: [
      { id: 'h9', at: 'Today, 11:05 AM', actor: 'Madhu K', summary: 'Marked Converted with ₹25,200 revenue' },
    ],
  },
  {
    id: 1008,
    registrationNumber: 'KA51BM6621',
    make: 'Toyota',
    model: 'Urban Cruiser Taisor',
    color: 'Cafe White',
    fuelType: 'Petrol',
    vin: 'MBJ508443321',
    registeredDate: '2024-06-18',
    customerName: 'Deepika Narayanan',
    customerPhone: '+919900887766',
    customerEmail: 'deepika.n@gmail.com',
    branchId: 21,
    branchName: 'Nandi Toyota Bommanahalli',
    submodule: 'Insurance',
    recommendationType: 'Live',
    status: 'Confirmed',
    purposeOfVisit: 'Periodic Maintenance Service',
    createdBy: 'Rajeshwari K',
    createdByRole: 'BSA',
    assignedPic: 'Nithya J N',
    potentialRevenue: 21000,
    revenueGenerated: null,
    followUpDate: '2026-12-07',
    updateReason: 'Policy renewal payment link sent',
    notes: 'Customer approved Bajaj Allianz bumper-to-bumper renewal.',
    createdAt: 'Yesterday, 05:00 PM',
    submoduleDetails: {
      Provider: 'Bajaj Allianz',
      'First Party Expiry': '2026-12-14',
      'Insurance Protect': 'Yes',
    },
    history: [
      { id: 'h10', at: 'Yesterday, 05:20 PM', actor: 'Nithya J N', summary: 'Confirmed Insurance renewal plan' },
    ],
  },
];

let state: SuperAdminState = {
  branches: initialBranches,
  leads: initialLeads,
  savedViews: [
    { id: 'v-all', name: 'All Leads', status: '', submodule: '', recommendation: 'all' },
    { id: 'v-ins-live', name: 'Insurance Live', status: '', submodule: 'Insurance', recommendation: 'Live' },
    { id: 'v-followup', name: 'Pending Follow-ups', status: 'Follow Up', submodule: '', recommendation: 'all' },
  ],
  users: initialUsers,
  roles: initialRoles,
  incentivePlans: [
    {
      id: 'plan-v3',
      version: 'v3 (Active)',
      effectiveFrom: '2026-11-01',
      status: 'active',
      note: 'Standard FY26-Q3 qualified lead rate structure',
      rates: [
        { roleName: 'Service Advisor', submodule: 'Insurance', amount: 500 },
        { roleName: 'Service Advisor', submodule: 'Dent', amount: 350 },
        { roleName: 'Service Advisor', submodule: 'Extended Warranty', amount: 450 },
        { roleName: 'Service Advisor', submodule: 'Battery', amount: 300 },
        { roleName: 'Service Advisor', submodule: 'FC', amount: 250 },
        { roleName: 'Service Advisor', submodule: 'Emission', amount: 200 },
      ],
    },
    {
      id: 'plan-v2',
      version: 'v2 (Archived)',
      effectiveFrom: '2026-07-01',
      status: 'archived',
      note: 'Prior Q2 promotional rates',
      rates: [
        { roleName: 'Service Advisor', submodule: 'Insurance', amount: 400 },
        { roleName: 'Service Advisor', submodule: 'Dent', amount: 300 },
        { roleName: 'Service Advisor', submodule: 'Extended Warranty', amount: 400 },
      ],
    },
  ],
  incentiveSwitches: initialBranches.slice(0, 3).flatMap((b) =>
    ALL_SUBMODULES.map((sm) => ({
      id: `sw-${b.id}-${sm.id}`,
      branchId: b.id,
      branchName: b.name,
      submodule: sm.name,
      enabled: true,
    })),
  ),
  payoutSchedule: { frequency: 'Monthly', cutoffDay: 28, autoPrepare: true },
  preparedRuns: [
    {
      id: 'run-dec-01',
      periodFrom: '2026-11-16',
      periodTo: '2026-11-30',
      eligibleUsers: 3,
      eligibleLeads: 15,
      eligibleAmount: 5250,
    },
  ],
  payoutPeople: [
    {
      userId: 21,
      empId: 'NT-SA-1021',
      name: 'Darshan V L',
      roleType: 'SA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedCount: 7,
      amount: 2650,
      status: 'requested',
      utrNumber: null,
      note: 'Submitted Nov II cycle (Hosur Rd)',
      updatedAt: 'Today, 10:05 AM',
      breakdown: [
        { submodule: 'Insurance', count: 3, amount: 1500 },
        { submodule: 'Dent', count: 2, amount: 700 },
        { submodule: 'Extended Warranty', count: 1, amount: 450 },
      ],
    },
    {
      userId: 22,
      empId: 'NT-SA-1022',
      name: 'Gopal Krishna G',
      roleType: 'SA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedCount: 5,
      amount: 1950,
      status: 'requested',
      utrNumber: null,
      note: 'Submitted Nov II cycle',
      updatedAt: 'Today, 10:05 AM',
      breakdown: [
        { submodule: 'Insurance', count: 2, amount: 1000 },
        { submodule: 'Battery', count: 2, amount: 600 },
        { submodule: 'Dent', count: 1, amount: 350 },
      ],
    },
    {
      userId: 23,
      empId: 'NT-SA-1023',
      name: 'Suresh S',
      roleType: 'SA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedCount: 4,
      amount: 1400,
      status: 'to_be_paid',
      utrNumber: null,
      note: null,
      updatedAt: 'Yesterday',
      breakdown: [
        { submodule: 'Insurance', count: 2, amount: 1000 },
        { submodule: 'Emission', count: 2, amount: 400 },
      ],
    },
    {
      userId: 25,
      empId: 'NT-SA-1025',
      name: 'Manjunath M',
      roleType: 'SA',
      branchName: 'Nandi Toyota Whitefield',
      qualifiedCount: 6,
      amount: 2300,
      status: 'approved',
      utrNumber: null,
      note: 'Approved by SuperAdmin',
      updatedAt: 'Yesterday',
      breakdown: [
        { submodule: 'Insurance', count: 3, amount: 1500 },
        { submodule: 'FC', count: 2, amount: 500 },
        { submodule: 'Emission', count: 1, amount: 300 },
      ],
    },
    {
      userId: 201,
      empId: 'NT-BSA-101',
      name: 'Rajeshwari K',
      roleType: 'BSA',
      branchName: 'Nandi Toyota Bommanahalli',
      qualifiedCount: 4,
      amount: 1550,
      status: 'payment_waiting',
      utrNumber: null,
      note: 'Included in NEFT export batch #44',
      updatedAt: '2 days ago',
      breakdown: [
        { submodule: 'Insurance', count: 2, amount: 1000 },
        { submodule: 'Battery', count: 1, amount: 300 },
        { submodule: 'FC', count: 1, amount: 250 },
      ],
    },
    {
      userId: 202,
      empId: 'NT-BSA-102',
      name: 'Nikhil Gowda',
      roleType: 'BSA',
      branchName: 'Nandi Toyota Whitefield',
      qualifiedCount: 5,
      amount: 1900,
      status: 'paid',
      utrNumber: 'UTR902114',
      note: 'Settled NEFT Nov Cycle I',
      updatedAt: '30 Nov, 4:15 PM',
      breakdown: [
        { submodule: 'Insurance', count: 2, amount: 1000 },
        { submodule: 'Extended Warranty', count: 2, amount: 900 },
      ],
    },
    {
      userId: 24,
      empId: 'NT-SA-1024',
      name: 'Adesh Kumar',
      roleType: 'SA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedCount: 2,
      amount: 700,
      status: 'rejected',
      utrNumber: null,
      note: 'Duplicate RC claim flagged on KA01PQ9120',
      updatedAt: '2 days ago',
      breakdown: [{ submodule: 'Dent', count: 2, amount: 700 }],
    },
  ],
  leadRules: [
    {
      key: 'duplicate_window_days',
      label: 'Duplicate check window',
      help: 'Days within which a repeat vehicle entry for the same submodule is flagged duplicate.',
      defaultDays: 15,
      overrides: [{ id: 'ov-1', scopeLabel: 'Insurance · Hosur Road', days: 20 }],
      history: [{ id: 'rh-1', at: 'Yesterday, 4:45 PM', summary: 'Organization default changed from 10 to 15 days' }],
    },
    {
      key: 'hot_window_days',
      label: 'Hot lead window',
      help: 'Days before expiry when a policy/warranty lead is automatically marked Hot.',
      defaultDays: 30,
      overrides: [],
      history: [{ id: 'rh-2', at: '15 Nov', summary: 'Initialized organization default to 30 days' }],
    },
    {
      key: 'live_window_days',
      label: 'Live lead window',
      help: 'Days a live check-in lead remains in the primary recommendation window.',
      defaultDays: 7,
      overrides: [],
      history: [],
    },
  ],
  auditLogs: [
    { id: 'aud-1', at: 'Today, 11:20 AM IST', actor: 'Sanjana', category: 'access', summary: 'Updated screen permissions for Insurance Primary PIC' },
    { id: 'aud-2', at: 'Today, 10:05 AM IST', actor: 'Kavya', category: 'payout', summary: 'Submitted 2 approval requests (Darshan V L, Gopal Krishna G)' },
    { id: 'aud-3', at: 'Yesterday, 05:10 PM IST', actor: 'Sanjana', category: 'file', summary: 'Downloaded payout batch sheet for Rajeshwari K' },
    { id: 'aud-4', at: 'Yesterday, 04:45 PM IST', actor: 'Sanjana', category: 'config', summary: 'Set duplicate_window_days org default to 15 days' },
  ],
  purposeOfVisits: [
    { id: 1, reason: 'Periodic Maintenance Service', visibleTo: 'Both', isActive: true },
    { id: 2, reason: 'Body & Paint Repair', visibleTo: 'Both', isActive: true },
    { id: 3, reason: 'General Checkup', visibleTo: 'SA', isActive: true },
    { id: 4, reason: 'Express Service', visibleTo: 'BSA', isActive: false },
  ],
};

const listeners = new Set<() => void>();
const notify = () => {
  for (const l of listeners) l();
};

const pushAudit = (category: AuditLogRecord['category'], summary: string, actor = 'Sanjana') => {
  state = {
    ...state,
    auditLogs: [
      { id: `aud-${Date.now()}-${seq++}`, at: 'Just now (IST)', actor, category, summary },
      ...state.auditLogs,
    ],
  };
};

export function getSuperAdminSnapshot(): SuperAdminState {
  return state;
}

export function getEffectiveAccountByEmail(email: string): DemoAccount | null {
  const clean = email.trim().toLowerCase();
  const orgUser = state.users.find((u) => u.email.toLowerCase() === clean && u.isActive);
  if (!orgUser) return null;

  const role = state.roles.find((r) => r.id === orgUser.roleId) ?? state.roles[0];
  const baseDemo = DEMO_ACCOUNTS.find((a) => a.email.toLowerCase() === clean);

  const isOrgWide = orgUser.branchIds.length === state.branches.length || role.branchSelection === 'organization';
  const primaryBranch = state.branches.find((b) => b.id === orgUser.branchIds[0]);
  const branchScope = isOrgWide
    ? `All Branches (${state.branches.length})`
    : orgUser.branchIds.length > 1
      ? `${orgUser.branchIds.length} Branches`
      : primaryBranch?.name ?? 'Assigned Branch';

  const submoduleName =
    role.submoduleSelection === 'fixed' && orgUser.submodules.length > 0
      ? orgUser.submodules[0]
      : undefined;

  return {
    id: orgUser.userId,
    empId: orgUser.empId,
    name: orgUser.name,
    email: orgUser.email,
    password: baseDemo?.password ?? DEMO_PASSWORD,
    roleName: role.name,
    shortLabel: baseDemo?.shortLabel ?? role.name,
    roleGroup:
      baseDemo?.roleGroup ??
      (role.systemRole === 'PIC'
        ? 'Module PICs'
        : role.systemRole === 'Manager'
          ? 'Module Managers'
          : role.systemRole === 'Admin' || role.systemRole === 'Finance'
            ? 'Leadership & Admin'
            : 'Field & Sales'),
    systemRole: role.systemRole,
    policyKind: role.policyKind,
    branchScope,
    submoduleName,
    allowedPlatforms: [...role.platforms],
    canAssignLeads: role.permissions.includes('leads.assign'),
    assignedOnly: role.systemRole === 'Service Advisor' || role.systemRole === 'PIC',
    capabilitiesSummary: [
      ...(role.permissions.length > 0 ? [`Permissions: ${role.permissions.join(', ')}`] : ['No capability permissions']),
      ...(role.webScreens.length > 0 ? [`Web Screens: ${role.webScreens.join(', ')}`] : []),
      ...(role.mobileScreens.length > 0 ? [`Mobile Screens: ${role.mobileScreens.join(', ')}`] : []),
    ],
  };
}

export interface ScopedAdminView {
  liveUser: OrgUserRecord | undefined;
  liveRole: RoleConfigRecord | undefined;
  isSuperAdmin: boolean;
  isScopedAdmin: boolean;
  isSingleBranchOnly: boolean;
  canAccessSettings: boolean;
  scopeTitle: string;
  branches: BranchRecord[];
  submodules: SubmoduleDef[];
  leads: LeadRecord[];
  users: OrgUserRecord[];
  roles: RoleConfigRecord[];
  payoutPeople: PayoutPersonRecord[];
  incentiveSwitches: IncentiveSwitchRecord[];
}

export function resolveScopedAdminData(
  snapshot: SuperAdminState,
  email?: string | null,
): ScopedAdminView {
  const cleanEmail = email?.trim().toLowerCase() ?? '';
  const liveUser = snapshot.users.find((u) => u.email.toLowerCase() === cleanEmail);
  const liveRole = liveUser ? snapshot.roles.find((r) => r.id === liveUser.roleId) : undefined;

  const isSuperAdmin = !liveRole || liveRole.policyKind === 'superadmin' || liveRole.locked;
  const isScopedAdmin = Boolean(liveRole && liveRole.policyKind === 'branch_admin');
  const isSingleBranchOnly = Boolean(
    isScopedAdmin && liveRole && (liveRole.branchSelection === 'single' || (liveUser?.branchIds.length ?? 0) === 1),
  );
  const canAccessSettings = isSuperAdmin;

  if (isSuperAdmin || !liveUser) {
    return {
      liveUser,
      liveRole,
      isSuperAdmin: true,
      isScopedAdmin: false,
      isSingleBranchOnly: false,
      canAccessSettings: true,
      scopeTitle: `Org Scope (${snapshot.branches.length})`,
      branches: snapshot.branches,
      submodules: ALL_SUBMODULES,
      leads: snapshot.leads,
      users: snapshot.users,
      roles: snapshot.roles,
      payoutPeople: snapshot.payoutPeople,
      incentiveSwitches: snapshot.incentiveSwitches,
    };
  }

  const branchSet = new Set(liveUser.branchIds);
  const subSet = new Set<SubmoduleName>(
    liveUser.submodules.length > 0 ? liveUser.submodules : ALL_SUBMODULES.map((s) => s.name),
  );
  const scopedBranches = snapshot.branches.filter((b) => branchSet.has(b.id));
  const scopedBranchNames = new Set(scopedBranches.map((b) => b.name));
  const scopedSubmodules = ALL_SUBMODULES.filter((sm) => subSet.has(sm.name));

  const scopeTitle =
    scopedBranches.length === 1
      ? scopedBranches[0].name.replace('Nandi Toyota ', '')
      : `${scopedBranches.length} Branch · ${scopedSubmodules.length} Mod`;

  return {
    liveUser,
    liveRole,
    isSuperAdmin: false,
    isScopedAdmin,
    isSingleBranchOnly,
    canAccessSettings: false,
    scopeTitle,
    branches: scopedBranches,
    submodules: scopedSubmodules,
    leads: snapshot.leads.filter((l) => branchSet.has(l.branchId) && subSet.has(l.submodule)),
    users: snapshot.users.filter(
      (u) => u.roleName !== 'SuperAdmin' && u.branchIds.some((id) => branchSet.has(id)),
    ),
    roles: snapshot.roles.filter((r) => !r.locked),
    payoutPeople: snapshot.payoutPeople
      .filter((p) => scopedBranchNames.has(p.branchName))
      .map((p) => {
        const filteredBreakdown = p.breakdown.filter((b) => subSet.has(b.submodule));
        return {
          ...p,
          breakdown: filteredBreakdown,
          amount: filteredBreakdown.reduce((sum, b) => sum + b.amount, 0),
        };
      })
      .filter((p) => p.breakdown.length > 0),
    incentiveSwitches: snapshot.incentiveSwitches.filter(
      (sw) => branchSet.has(sw.branchId) && subSet.has(sw.submodule),
    ),
  };
}

export function useSuperAdminStore() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

// ── Lead Mutations ─────────────────────────────────────────────────────────────

export function updateLeadStatus(
  leadId: number,
  input: {
    status: LeadStatusKey;
    revenueGenerated: number | null;
    followUpDate: string | null;
    updateReason: string | null;
    notes: string;
  },
) {
  state = {
    ...state,
    leads: state.leads.map((l) => {
      if (l.id !== leadId) return l;
      if (l.status === 'Converted' && l.revenueGenerated !== null) return l;
      const entry: LeadHistoryEntry = {
        id: `hist-${seq++}`,
        at: 'Just now',
        actor: 'Sanjana',
        summary: `Updated status to ${input.status}${
          input.revenueGenerated ? ` (₹${input.revenueGenerated.toLocaleString('en-IN')})` : ''
        }`,
      };
      return {
        ...l,
        status: input.status,
        revenueGenerated: input.revenueGenerated,
        followUpDate: input.followUpDate,
        updateReason: input.updateReason,
        notes: input.notes,
        history: [entry, ...l.history],
      };
    }),
  };
  notify();
}

export function updateLeadDetails(
  leadId: number,
  patch: Partial<Pick<LeadRecord, 'registrationNumber' | 'model' | 'color' | 'fuelType' | 'customerName' | 'customerPhone' | 'customerEmail' | 'notes'>>,
) {
  state = {
    ...state,
    leads: state.leads.map((l) => {
      if (l.id !== leadId) return l;
      const summary = patch.registrationNumber
        ? `Replaced vehicle registration to ${patch.registrationNumber}`
        : patch.customerName || patch.customerPhone
          ? 'Updated customer contact details'
          : 'Updated lead notes/car details';
      return {
        ...l,
        ...patch,
        history: [{ id: `hist-${seq++}`, at: 'Just now', actor: 'Sanjana', summary }, ...l.history],
      };
    }),
  };
  notify();
}

export function createSavedView(view: Omit<SavedLeadView, 'id'>) {
  state = {
    ...state,
    savedViews: [...state.savedViews, { ...view, id: `v-${seq++}` }],
  };
  notify();
}

export function deleteSavedView(viewId: string) {
  if (viewId === 'v-all') return;
  state = {
    ...state,
    savedViews: state.savedViews.filter((v) => v.id !== viewId),
  };
  notify();
}

// ── Onboarding Mutations ───────────────────────────────────────────────────────

export function addBranch(name: string, defaultPotential: number) {
  const clean = name.trim();
  if (!clean) return;
  const branch: BranchRecord = {
    id: seq++,
    name: clean,
    submodules: ALL_SUBMODULES.map((sm) => ({
      submoduleId: sm.id,
      name: sm.name,
      potentialRevenue: defaultPotential,
    })),
    generatedRevenue: 0,
    qualifiedLeads: 0,
    convertedLeads: 0,
  };
  state = { ...state, branches: [...state.branches, branch] };
  notify();
}

export function addUser(input: {
  name: string;
  email: string;
  phone: string;
  roleId: number;
  branchId?: number;
  branchIds?: number[];
  submodules: SubmoduleName[];
  reportingToName: string | null;
}) {
  const role = state.roles.find((r) => r.id === input.roleId);
  if (!role) return;
  const uid = seq++;
  const rawBranchIds =
    input.branchIds && input.branchIds.length > 0
      ? input.branchIds
      : input.branchId !== undefined
        ? [input.branchId]
        : [state.branches[0]?.id ?? 1];
  const resolvedBranchIds =
    role.branchSelection === 'organization'
      ? state.branches.map((b) => b.id)
      : role.branchSelection === 'single'
        ? [rawBranchIds[0]]
        : rawBranchIds;
  const resolvedSubmodules =
    role.submoduleSelection === 'all'
      ? ALL_SUBMODULES.map((s) => s.name)
      : role.submoduleSelection === 'none'
        ? []
        : input.submodules;
  const user: OrgUserRecord = {
    userId: uid,
    empId: `NT-${uid}`,
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone.trim() || '+919845000999',
    roleId: role.id,
    roleName: role.name,
    systemRole: role.systemRole,
    additionalRoles: [],
    branchIds: resolvedBranchIds,
    submodules: resolvedSubmodules,
    reportingToName: input.reportingToName,
    isActive: true,
  };

  let nextPayoutPeople = state.payoutPeople;
  if (role.systemRole === 'Service Advisor' || role.systemRole === 'PIC') {
    const roleType: 'SA' | 'BSA' = role.systemRole === 'Service Advisor' ? 'SA' : 'BSA';
    const activePlan = state.incentivePlans.find((p) => p.status === 'active');
    const firstSub: SubmoduleName = resolvedSubmodules[0] ?? 'Insurance';
    const rate =
      activePlan?.rates.find((r) => r.roleName === roleType && r.submodule === firstSub)?.amount ?? 250;
    const branchName =
      state.branches.find((b) => b.id === resolvedBranchIds[0])?.name ?? state.branches[0]?.name ?? 'Branch';
    nextPayoutPeople = [
      {
        userId: uid,
        empId: user.empId,
        name: user.name,
        roleType,
        branchName,
        qualifiedCount: 1,
        amount: rate,
        status: 'to_be_paid',
        utrNumber: null,
        note: `Onboarded ${role.name} · active ${firstSub} plan`,
        updatedAt: 'Just now',
        breakdown: [{ submodule: firstSub, count: 1, amount: rate }],
      },
      ...state.payoutPeople,
    ];
  }

  state = { ...state, users: [user, ...state.users], payoutPeople: nextPayoutPeople };
  pushAudit('access', `Onboarded ${user.name} as ${role.name} (${user.email})`);
  notify();
}

export function updateUser(
  userId: number,
  patch: Partial<Pick<OrgUserRecord, 'roleId' | 'branchIds' | 'submodules' | 'reportingToName' | 'email' | 'phone' | 'additionalRoles'>>,
) {
  let updatedTarget: OrgUserRecord | undefined;
  const nextUsers = state.users.map((u) => {
    if (u.userId !== userId) return u;
    const nextRole = patch.roleId ? state.roles.find((r) => r.id === patch.roleId) : undefined;
    const resolvedSystemRole = nextRole?.systemRole ?? u.systemRole;
    const cleanAdditional =
      resolvedSystemRole === 'Service Advisor' ? [] : (patch.additionalRoles ?? u.additionalRoles);
    updatedTarget = {
      ...u,
      ...patch,
      roleName: nextRole?.name ?? u.roleName,
      systemRole: resolvedSystemRole,
      additionalRoles: cleanAdditional,
    };
    return updatedTarget;
  });

  const nextPayoutPeople = state.payoutPeople.map((p) => {
    if (p.userId !== userId || !updatedTarget) return p;
    const primaryBranch = state.branches.find((b) => b.id === updatedTarget!.branchIds[0])?.name;
    const roleType: 'SA' | 'BSA' =
      updatedTarget.systemRole === 'Service Advisor'
        ? 'SA'
        : updatedTarget.systemRole === 'PIC'
          ? 'BSA'
          : p.roleType;
    return {
      ...p,
      roleType,
      branchName: primaryBranch ?? p.branchName,
      updatedAt: 'Just now',
    };
  });

  state = {
    ...state,
    users: nextUsers,
    payoutPeople: nextPayoutPeople,
  };
  if (updatedTarget) {
    pushAudit('access', `Updated user ${updatedTarget.name} (${updatedTarget.roleName})`);
  }
  notify();
}

export function deleteUser(userId: number) {
  const removed = state.users.find((u) => u.userId === userId);
  state = {
    ...state,
    users: state.users.filter((u) => u.userId !== userId),
    payoutPeople: state.payoutPeople.filter(
      (p) => !(p.userId === userId && (p.status === 'to_be_paid' || p.status === 'rejected')),
    ),
  };
  if (removed) {
    pushAudit('access', `Removed ${removed.name} (${removed.roleName}) & revoked app access`);
  }
  notify();
}

// ── Roles & Access Mutations ───────────────────────────────────────────────────

export function updateRoleConfig(
  roleId: number,
  patch: Partial<Pick<RoleConfigRecord, 'platforms' | 'webScreens' | 'mobileScreens' | 'permissions' | 'policyKind' | 'branchSelection' | 'submoduleSelection' | 'reportingPolicy'>>,
) {
  const target = state.roles.find((r) => r.id === roleId);
  if (!target || target.locked) return;
  const updatedRole: RoleConfigRecord = { ...target, ...patch };
  const allBranchIds = state.branches.map((b) => b.id);
  const allSubNames = ALL_SUBMODULES.map((s) => s.name);

  let affectedUsers = 0;
  const syncedUsers = state.users.map((u) => {
    if (u.roleId !== roleId) return u;
    affectedUsers += 1;
    let nextBranchIds = u.branchIds;
    if (patch.branchSelection === 'organization') {
      nextBranchIds = allBranchIds;
    } else if (patch.branchSelection === 'single' && u.branchIds.length > 1) {
      nextBranchIds = [u.branchIds[0]];
    }

    let nextSubmodules = u.submodules;
    if (patch.submoduleSelection === 'all') {
      nextSubmodules = allSubNames;
    } else if (patch.submoduleSelection === 'fixed') {
      nextSubmodules = [u.submodules[0] ?? 'Insurance'];
    } else if (patch.submoduleSelection === 'none') {
      nextSubmodules = [];
    }

    return {
      ...u,
      branchIds: nextBranchIds,
      submodules: nextSubmodules,
    };
  });

  state = {
    ...state,
    roles: state.roles.map((r) => (r.id === roleId ? updatedRole : r)),
    users: syncedUsers,
  };
  pushAudit(
    'access',
    `Updated ${target.name} config (${affectedUsers} active user${affectedUsers === 1 ? '' : 's'} synced)`,
  );
  notify();
}

export function createRole(input: { name: string; systemRole: SystemRole; policyKind: OnboardingPolicyKind }) {
  const clean = input.name.trim();
  if (!clean) return;
  const role: RoleConfigRecord = {
    id: seq++,
    name: clean,
    systemRole: input.systemRole,
    source: 'explicit',
    locked: false,
    platforms: ['web'],
    webScreens: ['dashboard', 'leads'],
    mobileScreens: [],
    permissions: ['analytics.read', 'leads.read'],
    policyKind: input.policyKind,
    branchSelection: input.systemRole === 'Service Advisor' ? 'single' : 'multiple',
    submoduleSelection: input.systemRole === 'Service Advisor' ? 'fixed' : 'multiple',
    reportingPolicy: input.systemRole === 'Service Advisor' ? 'team_lead' : 'none',
    onboardScope: 'none',
    contactEditScope: 'none',
  };
  state = { ...state, roles: [...state.roles, role] };
  pushAudit('access', `Created custom role "${clean}" (${input.systemRole})`);
  notify();
}

// ── Incentive Plans & Rules Mutations ──────────────────────────────────────────

export function createIncentivePlan(input: {
  effectiveFrom: string;
  note: string;
  rates: { roleName: string; submodule: SubmoduleName; amount: number }[];
}) {
  const ver = `v${state.incentivePlans.length + 2}`;
  const isImmediate = input.effectiveFrom <= '2026-12-03';
  const nextPlan: IncentivePlanRecord = {
    id: `plan-${seq++}`,
    version: `${ver} (${isImmediate ? 'Active' : 'Scheduled'})`,
    effectiveFrom: input.effectiveFrom,
    status: isImmediate ? 'active' : 'scheduled',
    note: input.note.trim() || 'Updated incentive rate plan',
    rates: input.rates,
  };

  let recalculatedCount = 0;
  const nextPayoutPeople = isImmediate
    ? state.payoutPeople.map((person) => {
        if (person.status !== 'to_be_paid' && person.status !== 'rejected') return person;
        recalculatedCount += 1;
        const nextBreakdown = person.breakdown.map((b) => {
          const matchedRate = input.rates.find(
            (r) => r.roleName === person.roleType && r.submodule === b.submodule,
          );
          const unitRate = matchedRate ? matchedRate.amount : Math.round(b.amount / Math.max(1, b.count));
          return { ...b, amount: unitRate * b.count };
        });
        return {
          ...person,
          breakdown: nextBreakdown,
          amount: nextBreakdown.reduce((s, b) => s + b.amount, 0),
          note: `Recalculated under ${ver} plan`,
          updatedAt: 'Just now',
        };
      })
    : state.payoutPeople;

  state = {
    ...state,
    incentivePlans: [
      nextPlan,
      ...state.incentivePlans.map((p) =>
        isImmediate && p.status === 'active'
          ? { ...p, status: 'archived' as const, version: p.version.replace('Active', 'Archived') }
          : p,
      ),
    ],
    payoutPeople: nextPayoutPeople,
  };
  pushAudit(
    'config',
    `Created incentive plan ${ver} effective ${input.effectiveFrom}${
      isImmediate ? ` (${recalculatedCount} pending SA/BSA accruals updated)` : ''
    }`,
  );
  notify();
}

export function toggleIncentiveSwitch(switchId: string) {
  const sw = state.incentiveSwitches.find((s) => s.id === switchId);
  if (!sw) return;
  const nextEnabled = !sw.enabled;
  state = {
    ...state,
    incentiveSwitches: state.incentiveSwitches.map((s) =>
      s.id === switchId ? { ...s, enabled: nextEnabled } : s,
    ),
    payoutPeople: state.payoutPeople.map((p) =>
      (p.status === 'to_be_paid' || p.status === 'rejected') &&
      p.branchName === sw.branchName &&
      p.breakdown.some((b) => b.submodule === sw.submodule)
        ? {
            ...p,
            note: nextEnabled
              ? `${sw.submodule} accruals active at ${sw.branchName}`
              : `${sw.submodule} accrual paused at ${sw.branchName} by SuperAdmin`,
            updatedAt: 'Just now',
          }
        : p,
    ),
  };
  pushAudit(
    'config',
    `${nextEnabled ? 'Enabled' : 'Paused'} ${sw.submodule} incentives at ${sw.branchName} (affects SA & BSA in branch)`,
  );
  notify();
}

export function updatePayoutSchedule(frequency: 'Monthly' | 'Bi-Weekly', autoPrepare: boolean) {
  state = {
    ...state,
    payoutSchedule: { ...state.payoutSchedule, frequency, autoPrepare },
  };
  pushAudit('config', `Updated payout schedule to ${frequency} (Auto-prepare: ${autoPrepare ? 'On' : 'Off'})`);
  notify();
}

export function updateLeadRuleDefault(key: LeadRuleRecord['key'], days: number) {
  const clean = Math.max(1, Math.min(180, Math.round(days)));
  state = {
    ...state,
    leadRules: state.leadRules.map((r) =>
      r.key === key
        ? {
            ...r,
            defaultDays: clean,
            history: [{ id: `rh-${seq++}`, at: 'Just now', summary: `Org default updated to ${clean} days` }, ...r.history],
          }
        : r,
    ),
  };
  pushAudit('config', `Updated lead rule ${key} default to ${clean} days`);
  notify();
}

export function addLeadRuleOverride(key: LeadRuleRecord['key'], scopeLabel: string, days: number) {
  const clean = Math.max(1, Math.min(180, Math.round(days)));
  state = {
    ...state,
    leadRules: state.leadRules.map((r) =>
      r.key === key
        ? {
            ...r,
            overrides: [...r.overrides, { id: `ov-${seq++}`, scopeLabel, days: clean }],
            history: [{ id: `rh-${seq++}`, at: 'Just now', summary: `Added exception ${scopeLabel}: ${clean} days` }, ...r.history],
          }
        : r,
    ),
  };
  pushAudit('config', `Added lead rule override (${scopeLabel}: ${clean} days)`);
  notify();
}

// ── Incentive Payouts Queue Mutations ──────────────────────────────────────────

export function dismissPreparedRun(runId: string) {
  state = { ...state, preparedRuns: state.preparedRuns.filter((r) => r.id !== runId) };
  notify();
}

export function submitPayoutRequests(userIds: number[]) {
  const target = new Set(userIds);
  state = {
    ...state,
    payoutPeople: state.payoutPeople.map((p) =>
      target.has(p.userId) && (p.status === 'to_be_paid' || p.status === 'rejected')
        ? { ...p, status: 'requested', note: 'Submitted for SuperAdmin approval', updatedAt: 'Just now' }
        : p,
    ),
  };
  pushAudit('payout', `Submitted ${target.size} incentive payout request(s) for approval`);
  notify();
}

export function decidePayoutRequests(
  userIds: number[],
  decision: 'approved' | 'rejected',
  note: string,
) {
  const target = new Set(userIds);
  const cleanNote = note.trim() || (decision === 'approved' ? 'Approved by SuperAdmin' : 'Returned for review');
  state = {
    ...state,
    payoutPeople: state.payoutPeople.map((p) =>
      target.has(p.userId) && p.status === 'requested'
        ? { ...p, status: decision, note: cleanNote, updatedAt: 'Just now' }
        : p,
    ),
  };
  pushAudit('payout', `${decision === 'approved' ? 'Approved' : 'Rejected'} ${target.size} payout request(s): ${cleanNote}`);
  notify();
}

export function downloadPayoutSheet(userIds: number[]) {
  const target = new Set(userIds);
  state = {
    ...state,
    payoutPeople: state.payoutPeople.map((p) =>
      target.has(p.userId) && p.status === 'approved'
        ? { ...p, status: 'payment_waiting', note: 'Sent in payout sheet', updatedAt: 'Just now' }
        : p,
    ),
  };
  pushAudit('file', `Downloaded payment sheet for ${target.size} approved incentive(s)`);
  notify();
}

export function confirmPayoutSettlement(userIds: number[], utrNumber: string) {
  const cleanUtr = utrNumber.trim() || `UTR${Date.now().toString().slice(-6)}`;
  const target = new Set(userIds);
  state = {
    ...state,
    payoutPeople: state.payoutPeople.map((p) =>
      target.has(p.userId) && (p.status === 'approved' || p.status === 'payment_waiting')
        ? { ...p, status: 'paid', utrNumber: cleanUtr, note: `Payment confirmed (${cleanUtr})`, updatedAt: 'Just now' }
        : p,
    ),
  };
  pushAudit('payout', `Confirmed payment settlement (${cleanUtr}) for ${target.size} recipient(s)`);
  notify();
}

// ── Settings: Purpose of Visit Mutations ───────────────────────────────────────

export function addPurposeOfVisit(reason: string, visibleTo: 'Both' | 'SA' | 'BSA') {
  const clean = reason.trim();
  if (!clean) return;
  state = {
    ...state,
    purposeOfVisits: [
      { id: seq++, reason: clean, visibleTo, isActive: true },
      ...state.purposeOfVisits,
    ],
  };
  pushAudit('config', `Added Purpose of Visit "${clean}" (${visibleTo})`);
  notify();
}

export function togglePurposeOfVisit(id: number) {
  state = {
    ...state,
    purposeOfVisits: state.purposeOfVisits.map((p) =>
      p.id === id ? { ...p, isActive: !p.isActive } : p,
    ),
  };
  notify();
}
