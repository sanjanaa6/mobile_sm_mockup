/**
 * In-memory multi-role mock database and auth session store for mobile_mockup.
 * Stores all role states, leads, payouts, onboarding, config, audit, and SA performance
 * strictly in memory (zero localStorage).
 */

import { useSyncExternalStore } from 'react';
import type { MobileRoleKey, User } from '@/types/user';
import type { LeadStatus, Submodule, VehicleLookupData } from '@/types/vehicle';

export type MobileMockAccount = User;

export const MOBILE_ROLE_ACCOUNTS: MobileMockAccount[] = [
  {
    uid: 'mock-353',
    userId: 353,
    email: 'sanjana@gmail.com',
    displayName: 'Sanjana',
    photoURL: null,
    emailVerified: true,
    role: 'SuperAdmin',
    roleTitle: 'SuperAdmin',
    empId: 'NT-001',
    phoneNumber: '+919845000353',
    branchId: 0,
    branchName: 'All Branches (7)',
  },
  {
    uid: 'mock-21',
    userId: 21,
    email: 'darshan@nanditoyota.com',
    displayName: 'Darshan V L',
    photoURL: null,
    emailVerified: true,
    role: 'Service Advisor',
    roleTitle: 'Service Advisor',
    empId: 'NT-SA-1021',
    phoneNumber: '+916360138365',
    branchId: 1,
    branchName: 'Nandi Toyota Hosur Road',
  },
  {
    uid: 'mock-11',
    userId: 11,
    email: 'ravi.pic@nanditoyota.com',
    displayName: 'Ravi K',
    photoURL: null,
    emailVerified: true,
    role: 'Primary PIC',
    roleTitle: 'Insurance Primary PIC',
    empId: 'NT-PIC-201',
    phoneNumber: '+919845011101',
    branchId: 1,
    branchName: 'Nandi Toyota Hosur Road',
    submoduleId: 2,
    submoduleName: 'Insurance',
  },
  {
    uid: 'mock-12',
    userId: 12,
    email: 'anita.spic@nanditoyota.com',
    displayName: 'Anita S',
    photoURL: null,
    emailVerified: true,
    role: 'Secondary PIC',
    roleTitle: 'Insurance Secondary PIC',
    empId: 'NT-SPIC-301',
    phoneNumber: '+919845022201',
    branchId: 1,
    branchName: 'Nandi Toyota Hosur Road',
    submoduleId: 2,
    submoduleName: 'Insurance',
  },
  {
    uid: 'mock-13',
    userId: 13,
    email: 'kiran.bpic@nanditoyota.com',
    displayName: 'Kiran Gowda',
    photoURL: null,
    emailVerified: true,
    role: 'Branch PIC',
    roleTitle: 'Insurance Branch PIC',
    empId: 'NT-BPIC-401',
    phoneNumber: '+919845033301',
    branchId: 20,
    branchName: 'Nandi Toyota Whitefield',
    submoduleId: 2,
    submoduleName: 'Insurance',
  },
  {
    uid: 'mock-355',
    userId: 355,
    email: 'aravind.tl@nanditoyota.com',
    displayName: 'Aravind Menon',
    photoURL: null,
    emailVerified: true,
    role: 'Team Lead',
    roleTitle: 'Team Lead',
    empId: 'NT-TL-001',
    phoneNumber: '+919845000355',
    branchId: 1,
    branchName: 'Nandi Toyota Hosur Road',
  },
  {
    uid: 'mock-354',
    userId: 354,
    email: 'kavya@nanditoyota.com',
    displayName: 'Kavya',
    photoURL: null,
    emailVerified: true,
    role: 'Accounts Executive',
    roleTitle: 'Accounts Executive',
    empId: 'NT-002',
    phoneNumber: '+919845000354',
    branchId: 0,
    branchName: 'All Branches (7)',
  },
  {
    uid: 'mock-10',
    userId: 10,
    email: 'ramesh.mm@nanditoyota.com',
    displayName: 'Ramesh V',
    photoURL: null,
    emailVerified: true,
    role: 'Module Manager',
    roleTitle: 'Insurance Module Manager',
    empId: 'NT-MM-101',
    phoneNumber: '+919845010101',
    branchId: 0,
    branchName: 'All Branches (7)',
    submoduleId: 2,
    submoduleName: 'Insurance',
  },
];

export type MockBranchItem = {
  id: number;
  name: string;
  potentialRevenue: number;
  qualifiedLeads: number;
  convertedLeads: number;
  generatedRevenue: number;
};

export const INITIAL_BRANCHES: MockBranchItem[] = [
  { id: 1, name: 'Nandi Toyota Hosur Road', potentialRevenue: 1160000, qualifiedLeads: 73, convertedLeads: 40, generatedRevenue: 649000 },
  { id: 20, name: 'Nandi Toyota Whitefield', potentialRevenue: 920000, qualifiedLeads: 58, convertedLeads: 31, generatedRevenue: 512000 },
  { id: 21, name: 'Nandi Toyota Bommanahalli', potentialRevenue: 780000, qualifiedLeads: 47, convertedLeads: 25, generatedRevenue: 418000 },
  { id: 23, name: 'Nandi Toyota Kanakapura Road', potentialRevenue: 640000, qualifiedLeads: 39, convertedLeads: 19, generatedRevenue: 334000 },
  { id: 24, name: 'Nandi Toyota Banaswadi', potentialRevenue: 590000, qualifiedLeads: 34, convertedLeads: 17, generatedRevenue: 289000 },
  { id: 30, name: 'BG Road', potentialRevenue: 510000, qualifiedLeads: 29, convertedLeads: 14, generatedRevenue: 245000 },
  { id: 31, name: 'KR Road', potentialRevenue: 470000, qualifiedLeads: 26, convertedLeads: 13, generatedRevenue: 218000 },
];

export type MockVehicleSeed = {
  id: number;
  registration_number: string;
  make: string;
  model: string;
  color: string;
  fuel_type: string;
  body_type: string;
  ownerName: string;
  ownerPhone: string;
};

export const MOCK_VEHICLES: MockVehicleSeed[] = [
  {
    id: 501,
    registration_number: 'KA01MN4821',
    make: 'Toyota',
    model: 'Innova Hycross',
    color: 'Platinum White',
    fuel_type: 'Hybrid',
    body_type: 'MPV',
    ownerName: 'Raghavendra Rao',
    ownerPhone: '+919845123456',
  },
  {
    id: 502,
    registration_number: 'KA03AB7719',
    make: 'Toyota',
    model: 'Fortuner',
    color: 'Attitude Black',
    fuel_type: 'Diesel',
    body_type: 'SUV',
    ownerName: 'Meenakshi Iyer',
    ownerPhone: '+919880445566',
  },
  {
    id: 503,
    registration_number: 'KA05CD2190',
    make: 'Toyota',
    model: 'Urban Cruiser Hyryder',
    color: 'Gaming Grey',
    fuel_type: 'Hybrid',
    body_type: 'SUV',
    ownerName: 'Arjun Menon',
    ownerPhone: '+919900112233',
  },
  {
    id: 504,
    registration_number: 'KA02EF9088',
    make: 'Toyota',
    model: 'Glanza',
    color: 'Sportin Red',
    fuel_type: 'Petrol',
    body_type: 'Hatchback',
    ownerName: 'Sneha Kulkarni',
    ownerPhone: '+919845998877',
  },
  {
    id: 505,
    registration_number: 'KA04GH5512',
    make: 'Toyota',
    model: 'Innova Crysta',
    color: 'Silver Metallic',
    fuel_type: 'Diesel',
    body_type: 'MPV',
    ownerName: 'Vikram Deshmukh',
    ownerPhone: '+919740112244',
  },
];

export type MockRoleLead = {
  id: number;
  registrationNumber: string;
  model: string;
  customerName: string;
  customerPhone: string;
  submodule: Submodule;
  branchId: number;
  branchName: string;
  status: LeadStatus;
  leadType: 'Live' | 'Backdated';
  purposeOfVisit: string;
  createdById: number;
  createdByName: string;
  assignedPicId: number | null;
  assignedPicName: string | null;
  potentialRevenue: number;
  generatedRevenue: number;
  notes: string;
  updatedAt: string;
};

export type MobilePayoutStatus =
  | 'To be Paid'
  | 'Waiting for approval'
  | 'Approved'
  | 'On hold'
  | 'Rejected'
  | 'Paid';

export type MockPayoutRequest = {
  userId: number;
  empId: string;
  name: string;
  roleType: 'SA' | 'BSA';
  branchName: string;
  qualifiedLeads: number;
  totalIncentive: number;
  status: MobilePayoutStatus;
  utrNumber: string | null;
  decisionNote: string | null;
  modulesBreakdown: Array<{ name: string; count: number; amount: number }>;
};

export type MockSaPerformanceBand = 'Top Performer' | 'On Track' | 'Needs Coaching';

export type MockSaCoachingNote = {
  id: string;
  note: string;
  author: string;
  createdAt: string;
};

export type MockSaPerformanceItem = {
  userId: number;
  empId: string;
  name: string;
  branchId: number;
  branchName: string;
  generatedLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  qualifiedRevenue: number;
  generatedRevenue: number;
  incentiveAccrued: number;
  performanceBand: MockSaPerformanceBand;
  lastActivity: string;
  modules: Array<{ name: string; generated: number; qualified: number; converted: number; revenue: number }>;
  coachingNotes: MockSaCoachingNote[];
};

export type MockModuleRate = {
  id: number;
  moduleName: string;
  name: string;
  rate: number;
  enabled: boolean;
  qualified: number;
  color: string;
};

export type MockOrgUser = {
  userId: number;
  name: string;
  email: string;
  empId: string;
  roleId: number;
  roleName: string;
  branchIds: number[];
  reportingToId: number | null;
  reportingToName: string | null;
  isActive: boolean;
};

export type MockRoleConfigItem = {
  id: number;
  name: string;
  systemRole: string;
  platforms: Array<'web' | 'mobile'>;
  permissionsCount: number;
  branchPolicy: 'Organization' | 'Single branch' | 'Multi branch';
  locked: boolean;
};

export type MockLeadRuleItem = {
  key: 'duplicate_window_days' | 'hot_window_days' | 'live_window_days';
  label: string;
  help: string;
  days: number;
};

export type MockPurposeOfVisitItem = {
  id: number;
  reason: string;
  visibleTo: 'Both' | 'SA' | 'BSA';
  isActive: boolean;
};

export type MockAuditEntry = {
  id: string;
  at: string;
  actor: string;
  category: 'payout' | 'config' | 'access' | 'onboarding';
  summary: string;
};

export const SECONDARY_PIC_OPTIONS = [
  { id: 12, name: 'Anita S' },
  { id: 14, name: 'Prakash V' },
  { id: 15, name: 'Sunil S P' },
];

type MobileMockState = {
  activeAccount: MobileMockAccount;
  branches: MockBranchItem[];
  orgUsers: MockOrgUser[];
  roleConfigs: MockRoleConfigItem[];
  leadRules: MockLeadRuleItem[];
  purposeOfVisits: MockPurposeOfVisitItem[];
  auditLogs: MockAuditEntry[];
  leads: MockRoleLead[];
  payouts: MockPayoutRequest[];
  saTeam: MockSaPerformanceItem[];
  moduleRates: MockModuleRate[];
  recentSearches: Array<{ plateNumber: string; searchedAt: string }>;
};

let nextIdSeq = 400;

let state: MobileMockState = {
  activeAccount: MOBILE_ROLE_ACCOUNTS[0],
  branches: INITIAL_BRANCHES,
  orgUsers: [
    { userId: 353, name: 'Sanjana', email: 'sanjana@gmail.com', empId: 'NT-001', roleId: 1, roleName: 'SuperAdmin', branchIds: [1, 20, 21, 23, 24, 30, 31], reportingToId: null, reportingToName: null, isActive: true },
    { userId: 354, name: 'Kavya', email: 'kavya@nanditoyota.com', empId: 'NT-002', roleId: 15, roleName: 'Accounts Executive', branchIds: [1, 20, 21, 23, 24, 30, 31], reportingToId: null, reportingToName: null, isActive: true },
    { userId: 355, name: 'Aravind Menon', email: 'aravind.tl@nanditoyota.com', empId: 'NT-TL-001', roleId: 16, roleName: 'Team Lead', branchIds: [1], reportingToId: null, reportingToName: null, isActive: true },
    { userId: 356, name: 'Deepak Rao', email: 'deepak.tl@nanditoyota.com', empId: 'NT-TL-002', roleId: 16, roleName: 'Team Lead', branchIds: [20], reportingToId: null, reportingToName: null, isActive: true },
    { userId: 11, name: 'Ravi K', email: 'ravi.pic@nanditoyota.com', empId: 'NT-PIC-201', roleId: 6, roleName: 'Insurance Primary PIC', branchIds: [1], reportingToId: 1, reportingToName: 'Sanjana', isActive: true },
    { userId: 12, name: 'Anita S', email: 'anita.spic@nanditoyota.com', empId: 'NT-SPIC-301', roleId: 7, roleName: 'Insurance Secondary PIC', branchIds: [1], reportingToId: 11, reportingToName: 'Ravi K', isActive: true },
    { userId: 13, name: 'Kiran Gowda', email: 'kiran.bpic@nanditoyota.com', empId: 'NT-BPIC-401', roleId: 8, roleName: 'Insurance Branch PIC', branchIds: [20], reportingToId: 11, reportingToName: 'Ravi K', isActive: true },
    { userId: 21, name: 'Darshan V L', email: 'darshan@nanditoyota.com', empId: 'NT-SA-1021', roleId: 14, roleName: 'Service Advisor', branchIds: [1], reportingToId: 355, reportingToName: 'Aravind Menon', isActive: true },
    { userId: 22, name: 'Gopal Krishna G', email: 'gopal@nanditoyota.com', empId: 'NT-SA-1022', roleId: 14, roleName: 'Service Advisor', branchIds: [1], reportingToId: 355, reportingToName: 'Aravind Menon', isActive: true },
    { userId: 23, name: 'Suresh S', email: 'suresh@nanditoyota.com', empId: 'NT-SA-1023', roleId: 14, roleName: 'Service Advisor', branchIds: [1], reportingToId: 355, reportingToName: 'Aravind Menon', isActive: true },
    { userId: 24, name: 'Adesh Kumar', email: 'adesh@nanditoyota.com', empId: 'NT-SA-1024', roleId: 14, roleName: 'Service Advisor', branchIds: [1], reportingToId: 355, reportingToName: 'Aravind Menon', isActive: true },
    { userId: 25, name: 'Manjunath M', email: 'manjunath@nanditoyota.com', empId: 'NT-SA-1025', roleId: 14, roleName: 'Service Advisor', branchIds: [20], reportingToId: 356, reportingToName: 'Deepak Rao', isActive: true },
  ],
  roleConfigs: [
    { id: 1, name: 'SuperAdmin', systemRole: 'Admin', platforms: ['web', 'mobile'], permissionsCount: 40, branchPolicy: 'Organization', locked: true },
    { id: 14, name: 'Service Advisor', systemRole: 'Service Advisor', platforms: ['mobile'], permissionsCount: 6, branchPolicy: 'Single branch', locked: false },
    { id: 16, name: 'Team Lead', systemRole: 'Manager', platforms: ['web'], permissionsCount: 8, branchPolicy: 'Single branch', locked: false },
    { id: 15, name: 'Accounts Executive', systemRole: 'Finance', platforms: ['web'], permissionsCount: 15, branchPolicy: 'Organization', locked: false },
    { id: 6, name: 'Insurance Primary PIC', systemRole: 'PIC', platforms: ['web', 'mobile'], permissionsCount: 12, branchPolicy: 'Single branch', locked: false },
    { id: 7, name: 'Insurance Secondary PIC', systemRole: 'PIC', platforms: ['web', 'mobile'], permissionsCount: 11, branchPolicy: 'Single branch', locked: false },
    { id: 8, name: 'Insurance Branch PIC', systemRole: 'PIC', platforms: ['web', 'mobile'], permissionsCount: 11, branchPolicy: 'Single branch', locked: false },
  ],
  leadRules: [
    { key: 'duplicate_window_days', label: 'Duplicate check window', help: 'Days within which a repeat vehicle lead is flagged duplicate.', days: 15 },
    { key: 'hot_window_days', label: 'Hot lead window', help: 'Days before expiry to auto-mark a lead Hot.', days: 30 },
    { key: 'live_window_days', label: 'Live lead window', help: 'Days before a live lead moves into backdated follow-up.', days: 7 },
  ],
  purposeOfVisits: [
    { id: 1, reason: 'Periodic Maintenance Service', visibleTo: 'Both', isActive: true },
    { id: 2, reason: 'Body & Paint Repair', visibleTo: 'Both', isActive: true },
    { id: 3, reason: 'General Checkup', visibleTo: 'SA', isActive: true },
    { id: 4, reason: 'Express Service', visibleTo: 'BSA', isActive: false },
  ],
  auditLogs: [
    { id: 'aud-1', at: 'Today, 11:20 AM IST', actor: 'Sanjana', category: 'access', summary: 'Enabled web & mobile screens for Insurance Primary PIC' },
    { id: 'aud-2', at: 'Today, 10:05 AM IST', actor: 'Kavya', category: 'payout', summary: 'Submitted 2 SA payout requests (Darshan V L, Gopal Krishna G) for SuperAdmin approval' },
    { id: 'aud-3', at: 'Yesterday, 4:45 PM IST', actor: 'Sanjana', category: 'config', summary: 'Updated duplicate_window_days for Insurance from 10 to 15 days' },
  ],
  leads: [
    {
      id: 1001,
      registrationNumber: 'KA01MN4821',
      model: 'Innova Hycross',
      customerName: 'Raghavendra Rao',
      customerPhone: '+919845123456',
      submodule: 'Insurance',
      branchId: 1,
      branchName: 'Nandi Toyota Hosur Road',
      status: 'Qualified',
      leadType: 'Live',
      purposeOfVisit: 'Periodic Maintenance Service',
      createdById: 21,
      createdByName: 'Darshan V L',
      assignedPicId: null,
      assignedPicName: null,
      potentialRevenue: 24500,
      generatedRevenue: 0,
      notes: 'Policy expiring in 12 days; prefers zero-dep quote.',
      updatedAt: '15m ago',
    },
    {
      id: 1002,
      registrationNumber: 'KA03AB7719',
      model: 'Fortuner',
      customerName: 'Meenakshi Iyer',
      customerPhone: '+919880445566',
      submodule: 'Dent',
      branchId: 1,
      branchName: 'Nandi Toyota Hosur Road',
      status: 'Converted',
      leadType: 'Live',
      purposeOfVisit: 'Body & Paint Repair',
      createdById: 22,
      createdByName: 'Gopal Krishna G',
      assignedPicId: 12,
      assignedPicName: 'Anita S',
      potentialRevenue: 36000,
      generatedRevenue: 34500,
      notes: 'Rear bumper scratch + right fender dent approved by customer.',
      updatedAt: '42m ago',
    },
    {
      id: 1003,
      registrationNumber: 'KA05CD2190',
      model: 'Urban Cruiser Hyryder',
      customerName: 'Arjun Menon',
      customerPhone: '+919900112233',
      submodule: 'Battery',
      branchId: 21,
      branchName: 'Nandi Toyota Bommanahalli',
      status: 'Follow Up',
      leadType: 'Live',
      purposeOfVisit: 'General Checkup',
      createdById: 23,
      createdByName: 'Suresh S',
      assignedPicId: 12,
      assignedPicName: 'Anita S',
      potentialRevenue: 11500,
      generatedRevenue: 0,
      notes: 'Battery health test at 58%, replacement quote shared.',
      updatedAt: '1h ago',
    },
    {
      id: 1004,
      registrationNumber: 'KA02EF9088',
      model: 'Glanza',
      customerName: 'Sneha Kulkarni',
      customerPhone: '+919845998877',
      submodule: 'Extended Warranty',
      branchId: 20,
      branchName: 'Nandi Toyota Whitefield',
      status: 'Confirmed',
      leadType: 'Backdated',
      purposeOfVisit: 'Periodic Maintenance Service',
      createdById: 25,
      createdByName: 'Manjunath M',
      assignedPicId: 14,
      assignedPicName: 'Prakash V',
      potentialRevenue: 15800,
      generatedRevenue: 15800,
      notes: '5th year Extended Warranty package confirmed.',
      updatedAt: '2h ago',
    },
    {
      id: 1005,
      registrationNumber: 'KA04GH5512',
      model: 'Innova Crysta',
      customerName: 'Vikram Deshmukh',
      customerPhone: '+919740112244',
      submodule: 'Insurance',
      branchId: 20,
      branchName: 'Nandi Toyota Whitefield',
      status: 'Hot',
      leadType: 'Live',
      purposeOfVisit: 'Periodic Maintenance Service',
      createdById: 26,
      createdByName: 'Yadu Kumar H D',
      assignedPicId: null,
      assignedPicName: null,
      potentialRevenue: 28000,
      generatedRevenue: 0,
      notes: 'Lapsed policy; priority inspection callback today.',
      updatedAt: '25m ago',
    },
    {
      id: 1006,
      registrationNumber: 'KA01XY3412',
      model: 'Rumion',
      customerName: 'Ananya Shetty',
      customerPhone: '+919980112299',
      submodule: 'Emission',
      branchId: 1,
      branchName: 'Nandi Toyota Hosur Road',
      status: 'Out of Reach',
      leadType: 'Live',
      purposeOfVisit: 'General Checkup',
      createdById: 21,
      createdByName: 'Darshan V L',
      assignedPicId: 12,
      assignedPicName: 'Anita S',
      potentialRevenue: 2400,
      generatedRevenue: 0,
      notes: 'Customer asked to call back after 5 PM.',
      updatedAt: '3h ago',
    },
  ],
  payouts: [
    {
      userId: 21,
      empId: 'NT-SA-1021',
      name: 'Darshan V L',
      roleType: 'SA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedLeads: 7,
      totalIncentive: 2650,
      status: 'Waiting for approval',
      utrNumber: null,
      decisionNote: null,
      modulesBreakdown: [
        { name: 'Insurance', count: 3, amount: 1500 },
        { name: 'Dent', count: 2, amount: 700 },
        { name: 'Extended Warranty', count: 1, amount: 450 },
      ],
    },
    {
      userId: 22,
      empId: 'NT-SA-1022',
      name: 'Gopal Krishna G',
      roleType: 'SA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedLeads: 5,
      totalIncentive: 1950,
      status: 'Waiting for approval',
      utrNumber: null,
      decisionNote: null,
      modulesBreakdown: [
        { name: 'Insurance', count: 2, amount: 1000 },
        { name: 'Battery', count: 2, amount: 600 },
        { name: 'Dent', count: 1, amount: 350 },
      ],
    },
    {
      userId: 23,
      empId: 'NT-SA-1023',
      name: 'Suresh S',
      roleType: 'SA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedLeads: 4,
      totalIncentive: 1400,
      status: 'To be Paid',
      utrNumber: null,
      decisionNote: null,
      modulesBreakdown: [
        { name: 'Insurance', count: 2, amount: 1000 },
        { name: 'Emission', count: 2, amount: 400 },
      ],
    },
    {
      userId: 201,
      empId: 'NT-BSA-101',
      name: 'Rajeshwari K',
      roleType: 'BSA',
      branchName: 'Nandi Toyota Hosur Road',
      qualifiedLeads: 4,
      totalIncentive: 1550,
      status: 'On hold',
      utrNumber: null,
      decisionNote: 'Verify customer receipt for FC lead',
      modulesBreakdown: [
        { name: 'Insurance', count: 2, amount: 1000 },
        { name: 'FC', count: 1, amount: 250 },
        { name: 'Battery', count: 1, amount: 300 },
      ],
    },
    {
      userId: 25,
      empId: 'NT-SA-1025',
      name: 'Manjunath M',
      roleType: 'SA',
      branchName: 'Nandi Toyota Whitefield',
      qualifiedLeads: 6,
      totalIncentive: 2300,
      status: 'Approved',
      utrNumber: null,
      decisionNote: null,
      modulesBreakdown: [
        { name: 'Insurance', count: 3, amount: 1500 },
        { name: 'Emission', count: 2, amount: 400 },
        { name: 'FC', count: 2, amount: 400 },
      ],
    },
    {
      userId: 202,
      empId: 'NT-BSA-102',
      name: 'Nikhil Gowda',
      roleType: 'BSA',
      branchName: 'Nandi Toyota Whitefield',
      qualifiedLeads: 5,
      totalIncentive: 1900,
      status: 'Paid',
      utrNumber: 'UTR902114',
      decisionNote: null,
      modulesBreakdown: [
        { name: 'Insurance', count: 2, amount: 1000 },
        { name: 'Extended Warranty', count: 2, amount: 900 },
      ],
    },
  ],
  saTeam: [
    {
      userId: 21,
      empId: 'NT-SA-1021',
      name: 'Darshan V L',
      branchId: 1,
      branchName: 'Nandi Toyota Hosur Road',
      generatedLeads: 34,
      qualifiedLeads: 25,
      convertedLeads: 15,
      qualifiedRevenue: 398000,
      generatedRevenue: 242500,
      incentiveAccrued: 2650,
      performanceBand: 'Top Performer',
      lastActivity: '15m ago · KA01MN4821 Insurance',
      modules: [
        { name: 'Insurance', generated: 12, qualified: 9, converted: 6, revenue: 138000 },
        { name: 'Dent', generated: 10, qualified: 7, converted: 4, revenue: 69500 },
        { name: 'Extended Warranty', generated: 6, qualified: 5, converted: 3, revenue: 24000 },
        { name: 'Battery', generated: 6, qualified: 4, converted: 2, revenue: 11000 },
      ],
      coachingNotes: [
        {
          id: 'cn-21-1',
          note: 'Strong Insurance & Dent momentum this week; prioritize the 2 pending Hycross renewals.',
          author: 'Aravind Menon',
          createdAt: 'Today, 10:30 AM',
        },
      ],
    },
    {
      userId: 22,
      empId: 'NT-SA-1022',
      name: 'Gopal Krishna G',
      branchId: 1,
      branchName: 'Nandi Toyota Hosur Road',
      generatedLeads: 28,
      qualifiedLeads: 19,
      convertedLeads: 11,
      qualifiedRevenue: 312000,
      generatedRevenue: 184000,
      incentiveAccrued: 1950,
      performanceBand: 'On Track',
      lastActivity: '1h ago · KA03AB7719 Dent Converted',
      modules: [
        { name: 'Insurance', generated: 10, qualified: 7, converted: 4, revenue: 96000 },
        { name: 'Dent', generated: 8, qualified: 5, converted: 3, revenue: 52000 },
        { name: 'Extended Warranty', generated: 5, qualified: 4, converted: 2, revenue: 21000 },
        { name: 'Battery', generated: 5, qualified: 3, converted: 2, revenue: 15000 },
      ],
      coachingNotes: [
        {
          id: 'cn-22-1',
          note: 'Good Dent closure on Fortuner; pitch Extended Warranty at bay check-in.',
          author: 'Aravind Menon',
          createdAt: 'Yesterday, 4:15 PM',
        },
      ],
    },
    {
      userId: 23,
      empId: 'NT-SA-1023',
      name: 'Suresh S',
      branchId: 1,
      branchName: 'Nandi Toyota Hosur Road',
      generatedLeads: 24,
      qualifiedLeads: 16,
      convertedLeads: 8,
      qualifiedRevenue: 254000,
      generatedRevenue: 128500,
      incentiveAccrued: 1400,
      performanceBand: 'On Track',
      lastActivity: '2h ago · KA05CD2190 Battery Follow Up',
      modules: [
        { name: 'Insurance', generated: 9, qualified: 6, converted: 3, revenue: 69000 },
        { name: 'Dent', generated: 7, qualified: 5, converted: 2, revenue: 35000 },
        { name: 'Battery', generated: 5, qualified: 3, converted: 2, revenue: 16500 },
        { name: 'Emission', generated: 3, qualified: 2, converted: 1, revenue: 8000 },
      ],
      coachingNotes: [],
    },
    {
      userId: 24,
      empId: 'NT-SA-1024',
      name: 'Adesh Kumar',
      branchId: 1,
      branchName: 'Nandi Toyota Hosur Road',
      generatedLeads: 21,
      qualifiedLeads: 13,
      convertedLeads: 6,
      qualifiedRevenue: 196000,
      generatedRevenue: 94000,
      incentiveAccrued: 950,
      performanceBand: 'Needs Coaching',
      lastActivity: '3h ago · KA01PQ9120 Battery',
      modules: [
        { name: 'Insurance', generated: 8, qualified: 5, converted: 2, revenue: 46000 },
        { name: 'Dent', generated: 6, qualified: 4, converted: 2, revenue: 32000 },
        { name: 'FC', generated: 4, qualified: 2, converted: 1, revenue: 9000 },
        { name: 'Emission', generated: 3, qualified: 2, converted: 1, revenue: 7000 },
      ],
      coachingNotes: [
        {
          id: 'cn-24-1',
          note: 'Review RC Pro policy expiry check on all periodic service bays.',
          author: 'Aravind Menon',
          createdAt: '2 days ago',
        },
      ],
    },
    {
      userId: 25,
      empId: 'NT-SA-1025',
      name: 'Manjunath M',
      branchId: 20,
      branchName: 'Nandi Toyota Whitefield',
      generatedLeads: 29,
      qualifiedLeads: 21,
      convertedLeads: 12,
      qualifiedRevenue: 345000,
      generatedRevenue: 210000,
      incentiveAccrued: 2300,
      performanceBand: 'Top Performer',
      lastActivity: '2h ago · KA02EF9088 Extended Warranty',
      modules: [
        { name: 'Insurance', generated: 11, qualified: 8, converted: 5, revenue: 118000 },
        { name: 'Extended Warranty', generated: 8, qualified: 6, converted: 4, revenue: 54000 },
        { name: 'Emission', generated: 6, qualified: 4, converted: 2, revenue: 21000 },
        { name: 'FC', generated: 4, qualified: 3, converted: 1, revenue: 17000 },
      ],
      coachingNotes: [],
    },
  ],
  moduleRates: [
    { id: 2, moduleName: 'ClickPolicy', name: 'Insurance', rate: 500, enabled: true, qualified: 14, color: '#3B82F6' },
    { id: 9, moduleName: 'VAS', name: 'Extended Warranty', rate: 450, enabled: true, qualified: 5, color: '#8B5CF6' },
    { id: 1, moduleName: 'ClickDent', name: 'Dent', rate: 350, enabled: true, qualified: 7, color: '#EF4444' },
    { id: 10, moduleName: 'VAS', name: 'Battery', rate: 300, enabled: true, qualified: 4, color: '#F59E0B' },
    { id: 4, moduleName: 'ClickPolicy', name: 'FC', rate: 250, enabled: true, qualified: 3, color: '#10B981' },
    { id: 3, moduleName: 'ClickPolicy', name: 'Emission', rate: 200, enabled: true, qualified: 4, color: '#22C55E' },
  ],
  recentSearches: [
    { plateNumber: 'KA01MN4821', searchedAt: new Date(Date.now() - 18 * 60000).toISOString() },
    { plateNumber: 'KA03AB7719', searchedAt: new Date(Date.now() - 65 * 60000).toISOString() },
  ],
};

const listeners = new Set<() => void>();
const notify = () => {
  for (const l of listeners) l();
};

const pushAudit = (
  category: MockAuditEntry['category'],
  summary: string,
  actor?: string,
) => {
  const entry: MockAuditEntry = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    at: 'Just now (IST)',
    actor: actor || state.activeAccount.displayName || 'Sanjana',
    category,
    summary,
  };
  state = { ...state, auditLogs: [entry, ...state.auditLogs] };
};

export const subscribeMobileMockStore = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getMobileMockSnapshot = () => state;

export const useMobileMockStore = () =>
  useSyncExternalStore(subscribeMobileMockStore, getMobileMockSnapshot, getMobileMockSnapshot);

export function findAccountByRoleOrEmail(input: string): MobileMockAccount {
  const lower = input.trim().toLowerCase();
  const byEmail = MOBILE_ROLE_ACCOUNTS.find((a) => a.email?.toLowerCase() === lower);
  if (byEmail) return byEmail;

  if (lower.includes('darshan') || lower.includes('advisor') || lower.includes('sa@')) {
    return MOBILE_ROLE_ACCOUNTS[1];
  }
  if (lower.includes('spic') || lower.includes('anita') || lower.includes('secondary')) {
    return MOBILE_ROLE_ACCOUNTS[3];
  }
  if (lower.includes('bpic') || lower.includes('kiran') || lower.includes('branch')) {
    return MOBILE_ROLE_ACCOUNTS[4];
  }
  if (lower.includes('pic') || lower.includes('ravi')) {
    return MOBILE_ROLE_ACCOUNTS[2];
  }
  if (lower.includes('aravind') || lower.includes('tl') || lower.includes('team')) {
    return MOBILE_ROLE_ACCOUNTS[5];
  }
  if (lower.includes('kavya') || lower.includes('account') || lower.includes('finance')) {
    return MOBILE_ROLE_ACCOUNTS[6];
  }
  if (lower.includes('ramesh') || lower.includes('manager') || lower.includes('mm')) {
    return MOBILE_ROLE_ACCOUNTS[7];
  }
  return MOBILE_ROLE_ACCOUNTS[0];
}

export function setActiveMobileRole(role: MobileRoleKey): MobileMockAccount {
  const found = MOBILE_ROLE_ACCOUNTS.find((a) => a.role === role) ?? MOBILE_ROLE_ACCOUNTS[0];
  state = { ...state, activeAccount: found };
  notify();
  return found;
}

export function setActiveMobileAccount(account: MobileMockAccount) {
  state = { ...state, activeAccount: account };
  notify();
}

export function assignLeadToSecondaryPic(leadId: number, picId: number) {
  const pic = SECONDARY_PIC_OPTIONS.find((p) => p.id === picId);
  if (!pic) return;
  state = {
    ...state,
    leads: state.leads.map((l) =>
      l.id === leadId
        ? { ...l, assignedPicId: pic.id, assignedPicName: pic.name, updatedAt: 'Just now' }
        : l,
    ),
  };
  notify();
}

export function updateMockLeadStatus(
  leadId: number,
  status: LeadStatus,
  revenue?: number,
  note?: string,
) {
  state = {
    ...state,
    leads: state.leads.map((l) =>
      l.id === leadId
        ? {
            ...l,
            status,
            generatedRevenue:
              status === 'Converted' || status === 'Confirmed'
                ? revenue ?? l.potentialRevenue
                : l.generatedRevenue,
            notes: note?.trim() ? note.trim() : l.notes,
            updatedAt: 'Just now',
          }
        : l,
    ),
  };
  notify();
}

export function decideMobilePayouts(
  userIds: number[],
  status: 'Approved' | 'On hold' | 'Rejected',
  note?: string,
) {
  const target = new Set(userIds);
  state = {
    ...state,
    payouts: state.payouts.map((p) =>
      target.has(p.userId)
        ? { ...p, status, decisionNote: note?.trim() ? note.trim() : null }
        : p,
    ),
  };
  pushAudit(
    'payout',
    `Marked ${target.size} payout request(s) as ${status}${note?.trim() ? ` (${note.trim()})` : ''}`,
  );
  notify();
}

export function decideMobilePayout(userId: number, status: 'Approved' | 'On hold' | 'Rejected') {
  decideMobilePayouts([userId], status);
}

export function submitMobilePayoutsForApproval(userIds: number[]) {
  const target = new Set(userIds);
  state = {
    ...state,
    payouts: state.payouts.map((p) =>
      target.has(p.userId) && p.status === 'To be Paid'
        ? { ...p, status: 'Waiting for approval', decisionNote: null }
        : p,
    ),
  };
  pushAudit('payout', `Submitted ${target.size} SA payout request(s) for SuperAdmin approval`);
  notify();
}

export function settleMobilePayouts(userIds: number[], utrNumber: string, note?: string) {
  const cleanUtr = utrNumber.trim() || `UTR${Date.now().toString().slice(-6)}`;
  const target = new Set(userIds);
  state = {
    ...state,
    payouts: state.payouts.map((p) =>
      target.has(p.userId) && p.status === 'Approved'
        ? {
            ...p,
            status: 'Paid',
            utrNumber: cleanUtr,
            decisionNote: note?.trim() ? note.trim() : p.decisionNote,
          }
        : p,
    ),
  };
  pushAudit('payout', `Settled ${target.size} approved payout(s) with UTR ${cleanUtr}`);
  notify();
}

export function updateMockModuleRates(nextRates: MockModuleRate[]) {
  const rateByName = new Map(nextRates.map((m) => [m.name, m]));
  state = {
    ...state,
    moduleRates: nextRates,
    payouts: state.payouts.map((p) => {
      if (p.status !== 'To be Paid') return p;
      const updatedBreakdown = p.modulesBreakdown.map((mb) => {
        const cfg = rateByName.get(mb.name);
        if (!cfg) return mb;
        return { ...mb, amount: cfg.enabled ? mb.count * cfg.rate : 0 };
      });
      const total = updatedBreakdown.reduce((s, x) => s + x.amount, 0);
      return { ...p, modulesBreakdown: updatedBreakdown, totalIncentive: total };
    }),
  };
  pushAudit('config', 'Updated module-wise incentive rates (To be Paid recalculated)');
  notify();
}

export function addMockBranch(name: string, potentialRevenue: number) {
  const trimmed = name.trim();
  if (!trimmed) return;
  const newBranch: MockBranchItem = {
    id: nextIdSeq++,
    name: trimmed,
    potentialRevenue: Math.max(0, potentialRevenue),
    qualifiedLeads: 0,
    convertedLeads: 0,
    generatedRevenue: 0,
  };
  state = { ...state, branches: [...state.branches, newBranch] };
  pushAudit('onboarding', `Created branch "${trimmed}"`);
  notify();
}

export function addMockOrgUser(input: {
  name: string;
  email: string;
  roleId: number;
  branchIds: number[];
  reportingToId: number | null;
}) {
  const roleObj = state.roleConfigs.find((r) => r.id === input.roleId);
  const mgrObj = input.reportingToId
    ? state.orgUsers.find((u) => u.userId === input.reportingToId)
    : undefined;
  const clampedBranches =
    input.roleId === 16 || input.roleId === 14
      ? input.branchIds.slice(0, 1)
      : input.branchIds;
  const uid = nextIdSeq++;
  const nextUser: MockOrgUser = {
    userId: uid,
    name: input.name.trim(),
    email: input.email.trim(),
    empId: `NT-U-${uid}`,
    roleId: input.roleId,
    roleName: roleObj?.name ?? 'Service Advisor',
    branchIds: clampedBranches.length ? clampedBranches : [1],
    reportingToId: mgrObj?.userId ?? null,
    reportingToName: mgrObj?.name ?? null,
    isActive: true,
  };
  state = { ...state, orgUsers: [nextUser, ...state.orgUsers] };
  pushAudit('onboarding', `Onboarded ${nextUser.name} as ${nextUser.roleName}`);
  notify();
}

export function updateMockOrgUser(
  userId: number,
  updates: Partial<Pick<MockOrgUser, 'roleId' | 'branchIds' | 'reportingToId' | 'isActive'>>,
) {
  const roleObj = updates.roleId
    ? state.roleConfigs.find((r) => r.id === updates.roleId)
    : undefined;
  const mgrObj =
    updates.reportingToId !== undefined && updates.reportingToId !== null
      ? state.orgUsers.find((u) => u.userId === updates.reportingToId)
      : undefined;

  state = {
    ...state,
    orgUsers: state.orgUsers.map((u) => {
      if (u.userId !== userId) return u;
      const nextRoleId = updates.roleId ?? u.roleId;
      const nextBranches =
        updates.branchIds !== undefined
          ? nextRoleId === 16 || nextRoleId === 14
            ? updates.branchIds.slice(0, 1)
            : updates.branchIds
          : u.branchIds;
      return {
        ...u,
        roleId: nextRoleId,
        roleName: roleObj?.name ?? u.roleName,
        branchIds: nextBranches,
        reportingToId:
          updates.reportingToId !== undefined ? updates.reportingToId : u.reportingToId,
        reportingToName:
          updates.reportingToId !== undefined ? mgrObj?.name ?? null : u.reportingToName,
        isActive: updates.isActive !== undefined ? updates.isActive : u.isActive,
      };
    }),
  };
  pushAudit('onboarding', `Updated user #${userId} role/reporting assignment`);
  notify();
}

export function toggleMockRolePlatform(roleId: number, platform: 'web' | 'mobile') {
  state = {
    ...state,
    roleConfigs: state.roleConfigs.map((r) => {
      if (r.id !== roleId || r.locked) return r;
      const exists = r.platforms.includes(platform);
      const next = exists ? r.platforms.filter((p) => p !== platform) : [...r.platforms, platform];
      if (next.length === 0) return r;
      return { ...r, platforms: next };
    }),
  };
  pushAudit('access', `Updated ${platform} platform access for role #${roleId}`);
  notify();
}

export function updateMockLeadRule(key: MockLeadRuleItem['key'], days: number) {
  const clean = Math.max(1, Math.min(180, Math.round(days)));
  state = {
    ...state,
    leadRules: state.leadRules.map((r) => (r.key === key ? { ...r, days: clean } : r)),
  };
  pushAudit('config', `Updated lead rule ${key} to ${clean} days`);
  notify();
}

export function addMockPurposeOfVisit(reason: string, visibleTo: 'Both' | 'SA' | 'BSA') {
  const trimmed = reason.trim();
  if (!trimmed) return;
  state = {
    ...state,
    purposeOfVisits: [
      { id: nextIdSeq++, reason: trimmed, visibleTo, isActive: true },
      ...state.purposeOfVisits,
    ],
  };
  pushAudit('config', `Added Purpose of Visit "${trimmed}" (${visibleTo})`);
  notify();
}

export function toggleMockPurposeOfVisit(id: number) {
  state = {
    ...state,
    purposeOfVisits: state.purposeOfVisits.map((p) =>
      p.id === id ? { ...p, isActive: !p.isActive } : p,
    ),
  };
  notify();
}

export function addMockCoachingNote(saUserId: number, note: string) {
  const trimmed = note.trim();
  if (!trimmed) return;
  const author = state.activeAccount.displayName || 'Aravind Menon';
  const saObj = state.saTeam.find((s) => s.userId === saUserId);
  state = {
    ...state,
    saTeam: state.saTeam.map((s) =>
      s.userId === saUserId
        ? {
            ...s,
            coachingNotes: [
              { id: `cn-${saUserId}-${Date.now()}`, note: trimmed, author, createdAt: 'Just now' },
              ...s.coachingNotes,
            ],
          }
        : s,
    ),
  };
  if (saObj) {
    pushAudit('onboarding', `Recorded Team Lead check-in note for ${saObj.name}`, author);
  }
  notify();
}

const SUBMODULE_AVG_TICKET: Record<string, number> = {
  Insurance: 24500,
  Dent: 18500,
  'Extended Warranty': 16000,
  Battery: 8500,
  FC: 4200,
  Emission: 1800,
};

export function submitSaVisitToStore(input: {
  registrationNumber: string;
  purposeOfVisit?: string;
  convertSubmodules: string[];
  hasDentImages: boolean;
}) {
  const cleanPlate = input.registrationNumber.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'KA01MN4821';
  const vehicle = MOCK_VEHICLES.find((v) => v.registration_number === cleanPlate);
  const active = state.activeAccount;
  const branchId = active.branchId || 1;
  const branchName = active.branchName || 'Nandi Toyota Hosur Road';
  const creatorId = active.userId || 21;
  const creatorName = active.displayName || 'Darshan V L';
  const purpose =
    input.purposeOfVisit?.trim() ||
    state.purposeOfVisits.find((p) => p.isActive && (p.visibleTo === 'Both' || p.visibleTo === 'SA'))?.reason ||
    'Periodic Maintenance Service';

  const baseRecommended: Submodule[] = ['Insurance', 'Extended Warranty'];
  if (input.hasDentImages && !baseRecommended.includes('Dent')) {
    baseRecommended.push('Dent');
  }
  for (const c of input.convertSubmodules) {
    const sub = c as Submodule;
    if (!baseRecommended.includes(sub) && (sub !== 'Dent' || input.hasDentImages)) {
      baseRecommended.push(sub);
    }
  }

  const createdLeads: MockRoleLead[] = baseRecommended.map((sub) => {
    const isConverted = input.convertSubmodules.includes(sub);
    const est = SUBMODULE_AVG_TICKET[sub] ?? 12000;
    return {
      id: nextIdSeq++,
      registrationNumber: cleanPlate,
      model: vehicle?.model ?? 'Innova Hycross',
      customerName: vehicle?.ownerName ?? 'Walk-in Customer',
      customerPhone: vehicle?.ownerPhone ?? '+919845000000',
      submodule: sub,
      branchId,
      branchName,
      status: isConverted ? 'Confirmed' : 'Qualified',
      leadType: 'Live',
      purposeOfVisit: purpose,
      createdById: creatorId,
      createdByName: creatorName,
      assignedPicId: null,
      assignedPicName: null,
      potentialRevenue: est,
      generatedRevenue: isConverted ? est : 0,
      notes: `Captured via SA Recommendation (${purpose})`,
      updatedAt: 'Just now',
    };
  });

  const earnedIncentive = createdLeads.reduce((sum, l) => {
    const modRate = state.moduleRates.find((m) => m.name === l.submodule);
    return sum + (modRate?.enabled ? modRate.rate : 0);
  }, 0);
  const newQualifiedCount = createdLeads.length;
  const newConvertedCount = createdLeads.filter((l) => l.status === 'Confirmed').length;
  const newPotentialRev = createdLeads.reduce((s, l) => s + l.potentialRevenue, 0);
  const newGeneratedRev = createdLeads.reduce((s, l) => s + l.generatedRevenue, 0);

  state = {
    ...state,
    leads: [...createdLeads, ...state.leads],
    saTeam: state.saTeam.map((sa) => {
      if (sa.userId !== creatorId) return sa;
      return {
        ...sa,
        generatedLeads: sa.generatedLeads + newQualifiedCount,
        qualifiedLeads: sa.qualifiedLeads + newQualifiedCount,
        convertedLeads: sa.convertedLeads + newConvertedCount,
        qualifiedRevenue: sa.qualifiedRevenue + newPotentialRev,
        generatedRevenue: sa.generatedRevenue + newGeneratedRev,
        incentiveAccrued: sa.incentiveAccrued + earnedIncentive,
        lastActivity: `Just now · ${cleanPlate} ${createdLeads[0]?.submodule ?? 'Visit'}`,
      };
    }),
    payouts: state.payouts.map((p) => {
      if (p.userId !== creatorId) return p;
      return {
        ...p,
        qualifiedLeads: p.qualifiedLeads + newQualifiedCount,
        totalIncentive: p.totalIncentive + earnedIncentive,
      };
    }),
  };
  pushAudit(
    'onboarding',
    `${creatorName} captured ${createdLeads.length} lead(s) for ${cleanPlate} (${purpose})`,
    creatorName,
  );
  notify();
  return createdLeads;
}

export function addMockRecentSearch(plate: string) {
  const clean = plate.toUpperCase().replace(/\s+/g, '');
  const filtered = state.recentSearches.filter((r) => r.plateNumber !== clean);
  state = {
    ...state,
    recentSearches: [{ plateNumber: clean, searchedAt: new Date().toISOString() }, ...filtered].slice(
      0,
      5,
    ),
  };
  notify();
}

export function clearMockRecentSearches() {
  state = { ...state, recentSearches: [] };
  notify();
}

export function buildVehicleLookup(plate: string): VehicleLookupData {
  const clean = plate.toUpperCase().replace(/[^A-Z0-9]/g, '') || 'KA01MN4821';
  const match =
    MOCK_VEHICLES.find((v) => v.registration_number === clean) ?? {
      id: 599,
      registration_number: clean,
      make: 'Toyota',
      model: 'Innova Hycross',
      color: 'White Pearl',
      fuel_type: 'Hybrid',
      body_type: 'MPV',
      ownerName: 'Customer Visit',
      ownerPhone: '+919845000000',
    };

  const now = new Date().toISOString();
  return {
    lookup_id: `lkp-${match.id}-${Date.now()}`,
    rc_available: true,
    source: 'cache',
    fetched_at: now,
    vehicle: {
      id: match.id,
      registration_number: match.registration_number,
      make: match.make,
      model: match.model,
      color: match.color,
      fuel_type: match.fuel_type,
      body_type: match.body_type,
      registered_date: '2023-03-14',
      vin_number: `MBJ${match.id}900123`,
      chassis_number: `CH${match.id}7712`,
      engine_number: `EN${match.id}8841`,
    },
    leads: [
      {
        id: null,
        is_preview: true,
        lead_status: 'Hot',
        display_badge: 'recommended',
        lead_type: 'internal',
        lead_notes: 'Policy renewal due within 20 days',
        created_at: now,
        updated_at: now,
        module: 'ClickPolicy',
        submodule: 'Insurance',
        insurance: {
          id: 1,
          insurance_provider: 'ICICI Lombard',
          first_party_expiry_date: '2026-12-20',
          third_party_expiry_date: '2027-03-14',
          insurance_protect: true,
        },
      },
      {
        id: null,
        is_preview: true,
        lead_status: 'Target',
        display_badge: 'recommended',
        lead_type: 'internal',
        lead_notes: '4th year Extended Warranty eligible',
        created_at: now,
        updated_at: now,
        module: 'VAS',
        submodule: 'Extended Warranty',
        extended_warranty: {
          id: 1,
          expiry_date: '2026-12-30',
          status: 'Eligible',
        },
      },
      {
        id: null,
        is_preview: true,
        lead_status: 'Warm',
        display_badge: 'not_recommended',
        lead_type: 'internal',
        lead_notes: 'Emission valid till next quarter',
        created_at: now,
        updated_at: now,
        module: 'ClickPolicy',
        submodule: 'Emission',
        emission: {
          id: 1,
          expiry_date: '2027-02-10',
        },
      },
    ],
    dent_history: null,
    skipped: [],
  };
}
