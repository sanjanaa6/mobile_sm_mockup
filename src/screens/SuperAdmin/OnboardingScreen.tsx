import {
  ActionButton,
  BottomSheetModal,
  CardSurface,
  FilterChip,
  ScreenHeader,
  SearchField,
  SegmentedTabs,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import {
  ALL_SUBMODULES,
  addBranch,
  addUser,
  deleteUser,
  getReportingCandidates,
  updateUser,
  type OrgUserRecord,
  type RoleConfigRecord,
  type SubmoduleName,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

type TeamTab = 'users' | 'branches';

const formatINR = (amount: number) => `₹${Math.round(amount).toLocaleString('en-IN')}`;

const ADDITIONAL_ROLE_CANDIDATES = [
  'Module Manager',
  'Team Lead',
  'Accounts Executive',
  'Branch Service Advisor PIC',
  'Operations Manager',
];

function ReportingSelectorField({
  role,
  candidates,
  selectedName,
  onSelect,
  branchSelected,
}: {
  role: RoleConfigRecord | undefined;
  candidates: OrgUserRecord[];
  selectedName: string | null;
  onSelect: (name: string) => void;
  branchSelected: boolean;
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    setDropdownOpen(false);
  }, [role?.id, branchSelected]);

  if (!role || (role.reportingPolicy !== 'team_lead' && role.reportingPolicy !== 'module_manager')) {
    return null;
  }

  const isTeamLead = role.reportingPolicy === 'team_lead';
  const label = isTeamLead
    ? 'Reporting Manager (Team Lead) *'
    : 'Module Manager (Reporting To) *';

  if (!branchSelected) {
    return (
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View style={styles.policyNotice}>
          <Ionicons name="business-outline" size={15} color={FEColors.textMuted} />
          <Text style={styles.policyNoticeText}>Select a mandatory branch first.</Text>
        </View>
      </View>
    );
  }

  if (candidates.length === 0) {
    return (
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View style={styles.lockedBox}>
          <Ionicons name="alert-circle-outline" size={15} color={FEColors.dangerText} />
          <Text style={[styles.lockedText, { color: FEColors.dangerText }]}>
            No matching {isTeamLead ? 'Team Lead' : 'Module Manager'} assigned to this branch yet.
          </Text>
        </View>
      </View>
    );
  }

  // For PIC (module_manager): auto-assign when single MM matches, dropdown/chips when multiple
  if (!isTeamLead && candidates.length === 1) {
    return (
      <View style={styles.fieldGroup}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View style={styles.policyNotice}>
          <Ionicons name="checkmark-circle-outline" size={16} color={FEColors.successText} />
          <Text style={styles.policyNoticeText}>
            Auto-assigned:{' '}
            <Text style={{ fontWeight: '700', color: FEColors.textPrimary }}>
              {candidates[0].name}
            </Text>{' '}
            ({candidates[0].roleName})
          </Text>
        </View>
      </View>
    );
  }

  // For Service Advisor (team_lead) or multi-MM PIC: proper expandable dropdown of list of TLs / MMs
  const selectedCandidate = candidates.find((c) => c.name === selectedName);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        onPress={() => setDropdownOpen((prev) => !prev)}
        style={[
          styles.dropdownTrigger,
          dropdownOpen && { borderColor: FEColors.primary, backgroundColor: FEColors.primarySoftBg },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.dropdownTriggerText,
              !selectedCandidate && { color: FEColors.textSubtle },
            ]}
            numberOfLines={1}
          >
            {selectedCandidate
              ? `${selectedCandidate.name} (${selectedCandidate.empId})`
              : `Select ${isTeamLead ? 'Team Lead' : 'Module Manager'} (${candidates.length} available)`}
          </Text>
          {selectedCandidate ? (
            <Text style={styles.dropdownTriggerSub} numberOfLines={1}>
              {selectedCandidate.roleName} · {selectedCandidate.email}
            </Text>
          ) : null}
        </View>
        <Ionicons
          name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={FEColors.primary}
        />
      </Pressable>

      {dropdownOpen ? (
        <View style={styles.dropdownMenu}>
          {candidates.map((cand) => {
            const active = selectedName === cand.name;
            return (
              <Pressable
                key={cand.userId}
                onPress={() => {
                  onSelect(cand.name);
                  setDropdownOpen(false);
                }}
                style={[styles.dropdownOption, active && styles.dropdownOptionActive]}
              >
                <View style={styles.dropdownAvatar}>
                  <Text style={styles.dropdownAvatarText}>
                    {cand.name.slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.dropdownOptName, active && { color: FEColors.primary }]}>
                    {cand.name}
                  </Text>
                  <Text style={styles.dropdownOptMeta}>
                    {cand.empId} · {cand.roleName}
                  </Text>
                </View>
                {active ? (
                  <Ionicons name="checkmark-circle" size={18} color={FEColors.primary} />
                ) : (
                  <Ionicons name="ellipse-outline" size={18} color={FEColors.borderStrong} />
                )}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

export function OnboardingScreen() {
  const {
    store,
    isSuperAdmin,
    liveRole,
    scopeTitle,
    capabilities,
    branches: scopedBranches,
    submodules: scopedSubmodules,
    users: scopedUsers,
    roles: scopedRoles,
    onboardableRoles,
  } = useAdminScope();
  const [activeTab, setActiveTab] = useState<TeamTab>('users');
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState<number>(0);
  const [roleFilter, setRoleFilter] = useState<string>('');

  // Add Branch Modal
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [newBranchPotential, setNewBranchPotential] = useState('180000');

  // Add User Modal
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('+9198450');
  const [uRoleId, setURoleId] = useState<number>(scopedRoles[0]?.id ?? 1);
  const [uBranchIds, setUBranchIds] = useState<number[]>([scopedBranches[0]?.id ?? 1]);
  const [uSubmodules, setUSubmodules] = useState<SubmoduleName[]>([scopedSubmodules[0]?.name ?? 'Insurance']);
  const [uReportingTo, setUReportingTo] = useState<string | null>(null);

  // Edit User Modal
  const [editingUser, setEditingUser] = useState<OrgUserRecord | null>(null);
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRoleId, setEditRoleId] = useState<number>(1);
  const [editBranchIds, setEditBranchIds] = useState<number[]>([]);
  const [editSubmodules, setEditSubmodules] = useState<SubmoduleName[]>([]);
  const [editAdditionalRoles, setEditAdditionalRoles] = useState<string[]>([]);
  const [editReportingTo, setEditReportingTo] = useState<string | null>(null);

  // Delete Confirmation Modal
  const [deletingUser, setDeletingUser] = useState<OrgUserRecord | null>(null);

  const selectedAddRole: RoleConfigRecord | undefined = scopedRoles.find((r) => r.id === uRoleId);
  const selectedEditRole: RoleConfigRecord | undefined = scopedRoles.find((r) => r.id === editRoleId);

  const addReportingCandidates = useMemo(() => {
    return getReportingCandidates(
      store.users,
      store.roles,
      selectedAddRole,
      uBranchIds,
      uSubmodules,
    );
  }, [store.users, store.roles, selectedAddRole, uBranchIds, uSubmodules]);

  const editReportingCandidates = useMemo(() => {
    return getReportingCandidates(
      store.users,
      store.roles,
      selectedEditRole,
      editBranchIds,
      editSubmodules,
    ).filter((m) => m.userId !== editingUser?.userId);
  }, [store.users, store.roles, selectedEditRole, editBranchIds, editSubmodules, editingUser?.userId]);

  useEffect(() => {
    if (!selectedAddRole || (selectedAddRole.reportingPolicy !== 'module_manager' && selectedAddRole.reportingPolicy !== 'team_lead')) {
      return;
    }
    if (addReportingCandidates.length === 1) {
      if (uReportingTo !== addReportingCandidates[0].name) {
        setUReportingTo(addReportingCandidates[0].name);
      }
    } else if (uReportingTo && !addReportingCandidates.some((c) => c.name === uReportingTo)) {
      setUReportingTo(null);
    }
  }, [selectedAddRole, addReportingCandidates, uReportingTo]);

  useEffect(() => {
    if (!editingUser || !selectedEditRole || (selectedEditRole.reportingPolicy !== 'module_manager' && selectedEditRole.reportingPolicy !== 'team_lead')) {
      return;
    }
    if (editReportingCandidates.length === 1) {
      if (editReportingTo !== editReportingCandidates[0].name) {
        setEditReportingTo(editReportingCandidates[0].name);
      }
    } else if (editReportingTo && !editReportingCandidates.some((c) => c.name === editReportingTo)) {
      setEditReportingTo(null);
    }
  }, [editingUser, selectedEditRole, editReportingCandidates, editReportingTo]);

  const sortedOnboardableRoles = useMemo(() => {
    const rank = (r: RoleConfigRecord) => {
      if (r.policyKind === 'superadmin') return 1;
      if (r.policyKind === 'branch_admin') return 2;
      if (r.policyKind === 'module_manager') return 3;
      if (r.policyKind === 'pic') return 4;
      if (r.policyKind === 'service_advisor') return 5;
      return 6;
    };
    return [...onboardableRoles].sort((a, b) => rank(a) - rank(b) || a.id - b.id);
  }, [onboardableRoles]);

  const roleFilterNames = useMemo(() => {
    return Array.from(new Set(scopedUsers.map((u) => u.roleName)));
  }, [scopedUsers]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedUsers.filter((u) => {
      if (branchFilter && !u.branchIds.includes(branchFilter)) return false;
      if (roleFilter && u.roleName !== roleFilter) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.empId.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q)
      );
    });
  }, [scopedUsers, search, branchFilter, roleFilter]);

  const teamStats = useMemo(() => {
    const saCount = scopedUsers.filter((u) => u.systemRole === 'Service Advisor').length;
    const picCount = scopedUsers.filter((u) => u.systemRole === 'PIC').length;
    const leadCount = scopedUsers.filter((u) => u.systemRole === 'Team Lead' || u.systemRole === 'Manager').length;
    return { saCount, picCount, leadCount };
  }, [scopedUsers]);

  const handleOpenAddUser = () => {
    const defaultRole =
      sortedOnboardableRoles.find((r) => r.policyKind === 'branch_admin' || r.policyKind === 'pic' || r.policyKind === 'service_advisor') ??
      sortedOnboardableRoles[0] ??
      scopedRoles[0];
    const initialBranches =
      defaultRole?.branchSelection === 'organization'
        ? scopedBranches.map((b) => b.id)
        : [scopedBranches[0]?.id ?? 1];
    const initialSubs: SubmoduleName[] = defaultRole?.fixedSubmoduleName
      ? [defaultRole.fixedSubmoduleName]
      : defaultRole?.submoduleSelection === 'all'
        ? scopedSubmodules.map((s) => s.name)
        : defaultRole?.submoduleSelection === 'none'
          ? []
          : [scopedSubmodules[0]?.name ?? 'Insurance'];
    setUName('');
    setUEmail('');
    setUPhone('+9198450');
    setURoleId(defaultRole?.id ?? 1);
    setUBranchIds(initialBranches);
    setUSubmodules(initialSubs);
    const cands = getReportingCandidates(store.users, store.roles, defaultRole, initialBranches, initialSubs);
    setUReportingTo(cands.length === 1 ? cands[0].name : null);
    setAddUserOpen(true);
  };

  const handleSelectAddRole = (role: RoleConfigRecord) => {
    setURoleId(role.id);
    const nextBranchIds =
      role.branchSelection === 'organization'
        ? scopedBranches.map((b) => b.id)
        : role.branchSelection === 'single'
          ? [uBranchIds[0] ?? scopedBranches[0]?.id ?? 1]
          : uBranchIds.length > 0
            ? uBranchIds
            : [scopedBranches[0]?.id ?? 1];
    setUBranchIds(nextBranchIds);

    const nextSubs: SubmoduleName[] = role.fixedSubmoduleName
      ? [role.fixedSubmoduleName]
      : role.submoduleSelection === 'all'
        ? scopedSubmodules.map((s) => s.name)
        : role.submoduleSelection === 'fixed'
          ? [scopedSubmodules[0]?.name ?? 'Insurance']
          : role.submoduleSelection === 'none'
            ? []
            : uSubmodules.length > 0
              ? uSubmodules
              : [scopedSubmodules[0]?.name ?? 'Insurance'];
    setUSubmodules(nextSubs);

    if (role.reportingPolicy === 'none' || role.reportingPolicy === 'caller') {
      setUReportingTo(null);
    } else {
      const cands = getReportingCandidates(store.users, store.roles, role, nextBranchIds, nextSubs);
      setUReportingTo(cands.length === 1 ? cands[0].name : null);
    }
  };

  const toggleAddBranch = (id: number) => {
    if (!selectedAddRole || selectedAddRole.branchSelection === 'organization') return;
    if (selectedAddRole.branchSelection === 'single') {
      setUBranchIds([id]);
      return;
    }
    setUBranchIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((b) => b !== id) : prev) : [...prev, id],
    );
  };

  const toggleAddSubmodule = (sub: SubmoduleName) => {
    if (!selectedAddRole) return;
    if (selectedAddRole.submoduleSelection === 'fixed') {
      setUSubmodules([sub]);
      return;
    }
    setUSubmodules((prev) =>
      prev.includes(sub) ? (prev.length > 1 ? prev.filter((s) => s !== sub) : prev) : [...prev, sub],
    );
  };

  const handleCreateUser = () => {
    if (!uName.trim() || !uEmail.trim()) return;
    addUser({
      name: uName,
      email: uEmail,
      phone: uPhone,
      roleId: uRoleId,
      branchIds: uBranchIds,
      submodules: uSubmodules,
      reportingToName: uReportingTo,
    });
    setAddUserOpen(false);
  };

  const handleCreateBranch = () => {
    if (!newBranchName.trim()) return;
    const pot = Number(newBranchPotential.replace(/[^0-9]/g, '')) || 150000;
    addBranch(newBranchName, pot);
    setNewBranchName('');
    setNewBranchPotential('180000');
    setBranchModalOpen(false);
  };

  const openEditUser = (user: OrgUserRecord) => {
    setEditingUser(user);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setEditRoleId(user.roleId);
    setEditBranchIds([...user.branchIds]);
    setEditSubmodules([...user.submodules]);
    setEditAdditionalRoles([...user.additionalRoles]);
    setEditReportingTo(user.reportingToName);
  };

  const handleSelectEditRole = (role: RoleConfigRecord) => {
    setEditRoleId(role.id);
    if (role.systemRole === 'Service Advisor') {
      setEditAdditionalRoles([]);
    }
    if (role.branchSelection === 'organization') {
      setEditBranchIds(scopedBranches.map((b) => b.id));
    } else if (role.branchSelection === 'single' && editBranchIds.length > 1) {
      setEditBranchIds([editBranchIds[0]]);
    }
    if (role.fixedSubmoduleName) {
      setEditSubmodules([role.fixedSubmoduleName]);
    } else if (role.submoduleSelection === 'all') {
      setEditSubmodules(scopedSubmodules.map((s) => s.name));
    } else if (role.submoduleSelection === 'fixed') {
      setEditSubmodules([editSubmodules[0] ?? scopedSubmodules[0]?.name ?? 'Insurance']);
    } else if (role.submoduleSelection === 'none') {
      setEditSubmodules([]);
    }
  };

  const toggleEditBranch = (id: number) => {
    if (!selectedEditRole || selectedEditRole.branchSelection === 'organization') return;
    if (selectedEditRole.branchSelection === 'single') {
      setEditBranchIds([id]);
      return;
    }
    setEditBranchIds((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((b) => b !== id) : prev) : [...prev, id],
    );
  };

  const toggleEditSubmodule = (sub: SubmoduleName) => {
    if (!selectedEditRole || selectedEditRole.submoduleSelection === 'all' || selectedEditRole.submoduleSelection === 'none') return;
    if (selectedEditRole.submoduleSelection === 'fixed') {
      setEditSubmodules([sub]);
      return;
    }
    setEditSubmodules((prev) =>
      prev.includes(sub) ? (prev.length > 1 ? prev.filter((s) => s !== sub) : prev) : [...prev, sub],
    );
  };

  const toggleEditAdditionalRole = (roleName: string) => {
    if (
      selectedEditRole?.systemRole === 'Service Advisor' ||
      /service advisor|\bbsa\b/i.test(selectedEditRole?.name ?? '')
    ) {
      return;
    }
    setEditAdditionalRoles((prev) =>
      prev.includes(roleName) ? prev.filter((r) => r !== roleName) : [...prev, roleName],
    );
  };

  const handleSaveUserEdit = () => {
    if (!editingUser) return;
    updateUser(editingUser.userId, {
      email: editEmail.trim(),
      phone: editPhone.trim(),
      roleId: editRoleId,
      branchIds: editBranchIds,
      submodules: editSubmodules,
      additionalRoles: editAdditionalRoles,
      reportingToName: editReportingTo,
    });
    setEditingUser(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingUser) return;
    deleteUser(deletingUser.userId);
    setDeletingUser(null);
  };

  const branchNameMap = useMemo(() => {
    const map = new Map<number, string>();
    scopedBranches.forEach((b) => map.set(b.id, b.name));
    return map;
  }, [scopedBranches]);

  if (!capabilities.screens.onboarding) {
    return (
      <View style={styles.root}>
        <ScreenHeader
          title="Onboarding Restricted"
          subtitle="Team & Onboarding is not available for this role"
        />
        <View style={{ padding: FESpacing.lg }}>
          <CardSurface style={{ borderColor: FEColors.warningBorder, backgroundColor: FEColors.warningBg }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: FEColors.warningText }}>
              This role does not have access to Team & Onboarding.
            </Text>
          </CardSurface>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Team & Onboarding"
        subtitle={isSuperAdmin ? 'Nikhil Toyota · Branches & workforce access' : `Scoped Team · ${scopeTitle}`}
        rightAction={
          (activeTab === 'users' && capabilities.usersManage) || (activeTab === 'branches' && isSuperAdmin) ? (
            <ActionButton
              label={activeTab === 'users' ? '+ User' : '+ Branch'}
              onPress={() => (activeTab === 'users' ? handleOpenAddUser() : setBranchModalOpen(true))}
              style={{ paddingVertical: 8, paddingHorizontal: 12 }}
            />
          ) : undefined
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* 3-Step Organization Setup Progress Strip */}
        <CardSurface>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>ONBOARDING READINESS</Text>
            <StatusPill label={isSuperAdmin ? '3 / 3 Active' : scopeTitle} tone="success" />
          </View>
          <View style={styles.stepStrip}>
            <View style={styles.stepBox}>
              <View style={styles.stepDotDone}>
                <Ionicons name="checkmark" size={12} color="#FFFFFF" />
              </View>
              <Text style={styles.stepTitle}>Organization</Text>
              <Text style={styles.stepSub}>Nikhil Toyota</Text>
            </View>
            <View style={styles.stepConnector} />
            <View style={styles.stepBox}>
              <View style={styles.stepDotDone}>
                <Ionicons name="checkmark" size={12} color="#FFFFFF" />
              </View>
              <Text style={styles.stepTitle}>Branches</Text>
              <Text style={styles.stepSub}>{scopedBranches.length} visible</Text>
            </View>
            <View style={styles.stepConnector} />
            <View style={styles.stepBox}>
              <View style={styles.stepDotDone}>
                <Ionicons name="checkmark" size={12} color="#FFFFFF" />
              </View>
              <Text style={styles.stepTitle}>Users</Text>
              <Text style={styles.stepSub}>{scopedUsers.length} active</Text>
            </View>
          </View>
          <View style={styles.roleSummaryRow}>
            <Text style={styles.roleSummaryText}>
              {teamStats.saCount} Advisors · {teamStats.picCount} PICs · {teamStats.leadCount} Leads & Managers
            </Text>
          </View>
        </CardSurface>

        <SegmentedTabs<TeamTab>
          value={activeTab}
          onChange={setActiveTab}
          items={[
            { key: 'users', label: `Users (${scopedUsers.length})` },
            { key: 'branches', label: `Branches (${scopedBranches.length})` },
          ]}
        />

        {activeTab === 'users' ? (
          <>
            <SearchField
              value={search}
              onChangeText={setSearch}
              placeholder="Search name, emp ID, email, or phone..."
            />

            {scopedBranches.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                <FilterChip
                  label="All Scoped Branches"
                  active={branchFilter === 0}
                  onPress={() => setBranchFilter(0)}
                />
                {scopedBranches.map((b) => (
                  <FilterChip
                    key={b.id}
                    label={b.name}
                    active={branchFilter === b.id}
                    onPress={() => setBranchFilter(branchFilter === b.id ? 0 : b.id)}
                  />
                ))}
              </ScrollView>
            ) : null}

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              <FilterChip
                label="All Roles"
                active={roleFilter === ''}
                onPress={() => setRoleFilter('')}
              />
              {roleFilterNames.map((rn) => (
                <FilterChip
                  key={rn}
                  label={rn}
                  active={roleFilter === rn}
                  onPress={() => setRoleFilter(roleFilter === rn ? '' : rn)}
                />
              ))}
            </ScrollView>

            {filteredUsers.length === 0 ? (
              <CardSurface style={{ alignItems: 'center', paddingVertical: 28 }}>
                <Ionicons name="people-outline" size={26} color={FEColors.textSubtle} />
                <Text style={styles.emptyTitle}>No matching users</Text>
                <Text style={styles.emptySub}>Try clearing search or changing branch/role filters.</Text>
              </CardSurface>
            ) : (
              filteredUsers.map((u) => {
                const isAllBranches = isSuperAdmin && u.branchIds.length === scopedBranches.length;
                const visibleBranchNames = u.branchIds
                  .filter((id) => branchNameMap.has(id))
                  .map((id) => branchNameMap.get(id)!);
                const branchLabel = isAllBranches
                  ? 'All Branches'
                  : visibleBranchNames.join(', ');
                return (
                  <CardSurface key={u.userId} style={{ gap: 10 }}>
                    <View style={styles.userTopRow}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <View style={styles.nameRow}>
                          <Text style={styles.userName}>{u.name}</Text>
                          <View style={styles.empBadge}>
                            <Text style={styles.empText}>{u.empId}</Text>
                          </View>
                        </View>
                        <Text style={styles.userContact}>
                          {u.email} · {u.phone}
                        </Text>
                      </View>
                      <StatusPill label={u.isActive ? 'Active' : 'Inactive'} tone="success" />
                    </View>

                    <View style={styles.badgeWrap}>
                      <StatusPill label={u.roleName} tone="indigo" />
                      {u.additionalRoles.map((ar) => (
                        <StatusPill key={ar} label={`+ ${ar}`} tone="neutral" />
                      ))}
                    </View>

                    <View style={styles.metaGrid}>
                      <View style={styles.metaItem}>
                        <Text style={styles.metaLabel}>BRANCH ACCESS</Text>
                        <Text style={styles.metaValue} numberOfLines={1}>
                          {branchLabel || 'Unassigned'}
                        </Text>
                      </View>
                      <View style={styles.metaItem}>
                        <Text style={styles.metaLabel}>SUBMODULES</Text>
                        <Text style={styles.metaValue} numberOfLines={1}>
                          {u.submodules.length === ALL_SUBMODULES.length
                            ? 'All Submodules'
                            : u.submodules.length > 0
                              ? u.submodules.join(', ')
                              : u.systemRole === 'Service Advisor' || u.systemRole === 'Team Lead'
                                ? 'No module restriction'
                                : 'Org-level'}
                        </Text>
                      </View>
                    </View>

                    {u.reportingToName ? (
                      <Text style={styles.reportingText}>
                        Reports to <Text style={{ fontWeight: '700', color: FEColors.textPrimary }}>{u.reportingToName}</Text>
                      </Text>
                    ) : null}

                    {capabilities.usersManage ? (
                      <View style={styles.userActionsRow}>
                        <ActionButton
                          label="Edit User"
                          variant="outline"
                          icon="create-outline"
                          onPress={() => openEditUser(u)}
                          style={{ flex: 1, paddingVertical: 8 }}
                        />
                        <ActionButton
                          label="Remove"
                          variant="danger"
                          icon="trash-outline"
                          onPress={() => setDeletingUser(u)}
                          style={{ paddingVertical: 8, paddingHorizontal: 14 }}
                        />
                      </View>
                    ) : null}
                  </CardSurface>
                );
              })
            )}
          </>
        ) : (
          <>
            <View style={styles.branchHeaderRow}>
              <Text style={styles.sectionHeading}>
                {isSuperAdmin ? `Configured Branches (${scopedBranches.length})` : `Assigned Branches (${scopedBranches.length})`}
              </Text>
              {isSuperAdmin ? (
                <ActionButton
                  label="+ Add Branch"
                  variant="outline"
                  onPress={() => setBranchModalOpen(true)}
                  style={{ paddingVertical: 7, paddingHorizontal: 12 }}
                />
              ) : null}
            </View>

            {scopedBranches.map((branch) => {
              const allowedSubNames = new Set(scopedSubmodules.map((s) => s.name));
              const visibleSubs = branch.submodules.filter((sm) => allowedSubNames.has(sm.name));
              const totalPotential = visibleSubs.reduce((acc, s) => acc + s.potentialRevenue, 0);
              const staffCount = scopedUsers.filter((u) => u.branchIds.includes(branch.id)).length;
              return (
                <CardSurface key={branch.id} style={{ gap: 12 }}>
                  <View style={styles.userTopRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.userName}>{branch.name}</Text>
                      <Text style={styles.userContact}>
                        {staffCount} assigned staff · {branch.qualifiedLeads} qualified · {branch.convertedLeads} converted
                      </Text>
                    </View>
                    <StatusPill label={formatINR(branch.generatedRevenue)} tone="neutral" />
                  </View>

                  <View style={styles.potentialBanner}>
                    <Text style={styles.potentialLabel}>Total Monthly Submodule Potential</Text>
                    <Text style={styles.potentialValue}>{formatINR(totalPotential)}</Text>
                  </View>

                  <View style={styles.submoduleList}>
                    {visibleSubs.map((sm) => (
                      <View key={sm.submoduleId} style={styles.submoduleCell}>
                        <Text style={styles.smName} numberOfLines={1}>
                          {sm.name}
                        </Text>
                        <Text style={styles.smPot}>{formatINR(sm.potentialRevenue)}</Text>
                      </View>
                    ))}
                  </View>
                </CardSurface>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* Add Branch Modal */}
      <BottomSheetModal
        visible={branchModalOpen}
        title="Add New Branch"
        subtitle="Sets default monthly potential revenue across all 6 submodules."
        onClose={() => setBranchModalOpen(false)}
      >
        <View style={{ gap: 12 }}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Branch Name</Text>
            <TextInput
              value={newBranchName}
              onChangeText={setNewBranchName}
              placeholder="e.g. Mysore Road Hub"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Default Potential Revenue per Submodule (₹)</Text>
            <TextInput
              value={newBranchPotential}
              onChangeText={setNewBranchPotential}
              keyboardType="numeric"
              placeholder="180000"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <ActionButton
            label="Create Branch"
            onPress={handleCreateBranch}
            disabled={!newBranchName.trim()}
          />
        </View>
      </BottomSheetModal>

      {/* Add User Modal (Policy-Aware) */}
      <BottomSheetModal
        visible={addUserOpen}
        title="Onboard New User"
        subtitle="Scope, submodule picker & reporting manager follow the selected role policy."
        onClose={() => setAddUserOpen(false)}
      >
        <View style={{ gap: 14 }}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Full Name *</Text>
            <TextInput
              value={uName}
              onChangeText={setUName}
              placeholder="e.g. Karthik Rao"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Work Email *</Text>
            <TextInput
              value={uEmail}
              onChangeText={setUEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="karthik.rao@nikhiltoyota.in"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone</Text>
            <TextInput
              value={uPhone}
              onChangeText={setUPhone}
              keyboardType="phone-pad"
              placeholder="+919845000999"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Primary Role</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {sortedOnboardableRoles.map((r) => (
                <FilterChip
                  key={r.id}
                  label={r.name}
                  active={uRoleId === r.id}
                  onPress={() => handleSelectAddRole(r)}
                />
              ))}
            </ScrollView>
          </View>

          {selectedAddRole ? (
            <View style={styles.policyNotice}>
              <Ionicons name="shield-checkmark-outline" size={16} color={FEColors.textPrimary} />
              <Text style={styles.policyNoticeText}>
                {selectedAddRole.branchSelection === 'single'
                  ? 'Mandatory Single Branch'
                  : selectedAddRole.branchSelection === 'multiple'
                    ? 'Multi-Branch'
                    : 'All Branches'}{' '}
                ·{' '}
                {selectedAddRole.submoduleSelection === 'none'
                  ? 'No Module Field'
                  : selectedAddRole.submoduleSelection === 'fixed'
                    ? `Fixed Module (${selectedAddRole.fixedSubmoduleName ?? 'Locked'})`
                    : `${selectedAddRole.submoduleSelection} module`}{' '}
                · Reporting: {selectedAddRole.reportingPolicy === 'team_lead' ? 'Team Lead Dropdown' : selectedAddRole.reportingPolicy === 'module_manager' ? 'Module Manager' : 'None'}
              </Text>
            </View>
          ) : null}

          {selectedAddRole?.branchSelection === 'organization' ? (
            <Text style={styles.autoScopeHint}>All {scopedBranches.length} branches will be assigned automatically.</Text>
          ) : (
            <View style={styles.fieldGroup}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.fieldLabel}>
                  {selectedAddRole?.branchSelection === 'multiple'
                    ? `Assigned Branches (${uBranchIds.length} / ${scopedBranches.length})`
                    : 'Branch * (Mandatory · Select 1)'}
                </Text>
                {selectedAddRole?.branchSelection === 'multiple' && scopedBranches.length > 1 ? (
                  <Pressable
                    onPress={() =>
                      setUBranchIds(
                        uBranchIds.length === scopedBranches.length
                          ? [scopedBranches[0].id]
                          : scopedBranches.map((b) => b.id),
                      )
                    }
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: FEColors.textPrimary }}>
                      {uBranchIds.length === scopedBranches.length ? 'Reset to 1' : `Select All (${scopedBranches.length})`}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.wrapRow}>
                {scopedBranches.map((b) => (
                  <FilterChip
                    key={b.id}
                    label={b.name.replace('Nandi Toyota ', '')}
                    active={uBranchIds.includes(b.id)}
                    onPress={() => toggleAddBranch(b.id)}
                  />
                ))}
              </View>
            </View>
          )}

          {selectedAddRole?.submoduleSelection === 'all' ? (
            <Text style={styles.autoScopeHint}>All {scopedSubmodules.length} scoped submodules are enabled for this role.</Text>
          ) : selectedAddRole?.submoduleSelection === 'none' ? null : selectedAddRole?.fixedSubmoduleName ? (
            <View style={styles.policyNotice}>
              <Ionicons name="lock-closed-outline" size={15} color={FEColors.primary} />
              <Text style={styles.policyNoticeText}>
                Fixed Submodule: <Text style={{ fontWeight: '700', color: FEColors.textPrimary }}>{selectedAddRole.fixedSubmoduleName}</Text> (assigned automatically by {selectedAddRole.name})
              </Text>
            </View>
          ) : (
            <View style={styles.fieldGroup}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.fieldLabel}>
                  {selectedAddRole?.submoduleSelection === 'fixed'
                    ? 'Fixed Submodule (Single)'
                    : `Assigned Submodules (${uSubmodules.length} / ${scopedSubmodules.length})`}
                </Text>
                {selectedAddRole?.submoduleSelection === 'multiple' && scopedSubmodules.length > 1 ? (
                  <Pressable
                    onPress={() =>
                      setUSubmodules(
                        uSubmodules.length === scopedSubmodules.length
                          ? [scopedSubmodules[0].name]
                          : scopedSubmodules.map((s) => s.name),
                      )
                    }
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: FEColors.textPrimary }}>
                      {uSubmodules.length === scopedSubmodules.length ? 'Only 1' : `Select All (${scopedSubmodules.length})`}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.wrapRow}>
                {scopedSubmodules.map((sm) => (
                  <FilterChip
                    key={sm.id}
                    label={sm.name}
                    active={uSubmodules.includes(sm.name)}
                    onPress={() => toggleAddSubmodule(sm.name)}
                  />
                ))}
              </View>
            </View>
          )}

          <ReportingSelectorField
            role={selectedAddRole}
            candidates={addReportingCandidates}
            selectedName={uReportingTo}
            onSelect={setUReportingTo}
            branchSelected={
              selectedAddRole?.branchSelection === 'organization' || uBranchIds.length > 0
            }
          />

          <ActionButton
            label="Complete Onboarding"
            onPress={handleCreateUser}
            disabled={
              !uName.trim() ||
              !uEmail.trim() ||
              Boolean(selectedAddRole?.branchSelection === 'single' && uBranchIds.length !== 1) ||
              Boolean(
                selectedAddRole &&
                  (selectedAddRole.reportingPolicy === 'module_manager' ||
                    selectedAddRole.reportingPolicy === 'team_lead') &&
                  !uReportingTo,
              )
            }
          />
        </View>
      </BottomSheetModal>

      {/* Edit User Modal */}
      <BottomSheetModal
        visible={!!editingUser}
        title={editingUser ? `Edit ${editingUser.name}` : 'Edit User'}
        subtitle={editingUser ? `${editingUser.empId} · Contact, role, scope & additional roles` : ''}
        onClose={() => setEditingUser(null)}
      >
        <View style={{ gap: 14 }}>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              value={editEmail}
              onChangeText={setEditEmail}
              autoCapitalize="none"
              style={styles.textInput}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Phone</Text>
            <TextInput value={editPhone} onChangeText={setEditPhone} style={styles.textInput} />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Primary Role</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {sortedOnboardableRoles.map((r) => (
                <FilterChip
                  key={r.id}
                  label={r.name}
                  active={editRoleId === r.id}
                  onPress={() => handleSelectEditRole(r)}
                />
              ))}
            </ScrollView>
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.fieldLabel}>
                {selectedEditRole?.branchSelection === 'single'
                  ? 'Branch * (Mandatory · Select 1)'
                  : `Branch Access (${selectedEditRole?.branchSelection ?? 'multiple'})`}
              </Text>
              {selectedEditRole?.branchSelection === 'multiple' && scopedBranches.length > 1 ? (
                <Pressable
                  onPress={() =>
                    setEditBranchIds(
                      editBranchIds.length === scopedBranches.length
                        ? [scopedBranches[0].id]
                        : scopedBranches.map((b) => b.id),
                    )
                  }
                >
                  <Text style={{ fontSize: 11, fontWeight: '700', color: FEColors.textPrimary }}>
                    {editBranchIds.length === scopedBranches.length ? 'Only 1' : `All (${scopedBranches.length})`}
                  </Text>
                </Pressable>
              ) : null}
            </View>
            {selectedEditRole?.branchSelection === 'organization' ? (
              <Text style={styles.autoScopeHint}>Organization-wide role spans all branches.</Text>
            ) : (
              <View style={styles.wrapRow}>
                {scopedBranches.map((b) => (
                  <FilterChip
                    key={b.id}
                    label={b.name.replace('Nandi Toyota ', '')}
                    active={editBranchIds.includes(b.id)}
                    onPress={() => toggleEditBranch(b.id)}
                  />
                ))}
              </View>
            )}
          </View>

          {selectedEditRole?.submoduleSelection === 'all' ? (
            <Text style={styles.autoScopeHint}>All {scopedSubmodules.length} scoped submodules are enabled for this role.</Text>
          ) : selectedEditRole?.fixedSubmoduleName ? (
            <View style={styles.policyNotice}>
              <Ionicons name="lock-closed-outline" size={15} color={FEColors.primary} />
              <Text style={styles.policyNoticeText}>
                Fixed Submodule: <Text style={{ fontWeight: '700', color: FEColors.textPrimary }}>{selectedEditRole.fixedSubmoduleName}</Text> (fixed by role)
              </Text>
            </View>
          ) : selectedEditRole?.submoduleSelection !== 'none' ? (
            <View style={styles.fieldGroup}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.fieldLabel}>
                  Submodules ({selectedEditRole?.submoduleSelection === 'fixed' ? 'Single' : `${editSubmodules.length} / ${scopedSubmodules.length}`})
                </Text>
                {selectedEditRole?.submoduleSelection === 'multiple' && scopedSubmodules.length > 1 ? (
                  <Pressable
                    onPress={() =>
                      setEditSubmodules(
                        editSubmodules.length === scopedSubmodules.length
                          ? [scopedSubmodules[0].name]
                          : scopedSubmodules.map((s) => s.name),
                      )
                    }
                  >
                    <Text style={{ fontSize: 11, fontWeight: '700', color: FEColors.textPrimary }}>
                      {editSubmodules.length === scopedSubmodules.length ? 'Only 1' : `All (${scopedSubmodules.length})`}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.wrapRow}>
                {scopedSubmodules.map((sm) => (
                  <FilterChip
                    key={sm.id}
                    label={sm.name}
                    active={editSubmodules.includes(sm.name)}
                    onPress={() => toggleEditSubmodule(sm.name)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Additional Roles</Text>
            {selectedEditRole?.systemRole === 'Service Advisor' ||
            /service advisor|\bbsa\b/i.test(selectedEditRole?.name ?? '') ? (
              <View style={styles.lockedBox}>
                <Ionicons name="lock-closed-outline" size={15} color={FEColors.warningText} />
                <Text style={styles.lockedText}>
                  Single-role policy: Additional roles cannot be added to Service Advisor / BSA accounts.
                </Text>
              </View>
            ) : (
              <View style={styles.wrapRow}>
                {ADDITIONAL_ROLE_CANDIDATES.filter((rn) => {
                  if (rn === selectedEditRole?.name) return false;
                  if (isSuperAdmin) return true;
                  if (rn === 'Accounts Executive') return false;
                  if (liveRole?.policyKind === 'module_manager') {
                    return rn === 'Branch Service Advisor PIC';
                  }
                  return true;
                }).map((rn) => (
                  <FilterChip
                    key={rn}
                    label={rn}
                    active={editAdditionalRoles.includes(rn)}
                    onPress={() => toggleEditAdditionalRole(rn)}
                  />
                ))}
              </View>
            )}
          </View>

          <ReportingSelectorField
            role={selectedEditRole}
            candidates={editReportingCandidates}
            selectedName={editReportingTo}
            onSelect={setEditReportingTo}
            branchSelected={
              selectedEditRole?.branchSelection === 'organization' || editBranchIds.length > 0
            }
          />

          <ActionButton
            label="Save Changes"
            onPress={handleSaveUserEdit}
            disabled={
              Boolean(selectedEditRole?.branchSelection === 'single' && editBranchIds.length !== 1) ||
              Boolean(
                selectedEditRole &&
                  (selectedEditRole.reportingPolicy === 'module_manager' ||
                    selectedEditRole.reportingPolicy === 'team_lead') &&
                  !editReportingTo,
              )
            }
          />
        </View>
      </BottomSheetModal>

      {/* Delete User Confirmation Modal */}
      <BottomSheetModal
        visible={!!deletingUser}
        title="Remove User"
        subtitle="This revokes workspace access for the user in this organization."
        onClose={() => setDeletingUser(null)}
      >
        <View style={{ gap: 14 }}>
          <CardSurface style={{ backgroundColor: FEColors.dangerBg, borderColor: FEColors.dangerBorder }}>
            <Text style={{ fontSize: 13, fontWeight: '600', color: FEColors.dangerText }}>
              Confirm removing {deletingUser?.name} ({deletingUser?.empId}) — {deletingUser?.roleName}?
            </Text>
          </CardSurface>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <ActionButton
              label="Cancel"
              variant="outline"
              onPress={() => setDeletingUser(null)}
              style={{ flex: 1 }}
            />
            <ActionButton
              label="Delete User"
              variant="danger"
              onPress={handleConfirmDelete}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: FEColors.background,
  },
  content: {
    padding: FESpacing.lg,
    gap: 12,
    paddingBottom: 32,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: FEColors.textMuted,
  },
  stepStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBox: {
    alignItems: 'center',
    flex: 1,
    gap: 3,
  },
  stepDotDone: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: FEColors.successStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepConnector: {
    height: 1.5,
    width: 22,
    backgroundColor: FEColors.successBorder,
    marginBottom: 20,
  },
  stepTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  stepSub: {
    fontSize: 11,
    color: FEColors.textMuted,
  },
  roleSummaryRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
    alignItems: 'center',
  },
  roleSummaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  userTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  userName: {
    fontSize: 15,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  empBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: FERadius.sm,
    backgroundColor: FEColors.muted,
    borderWidth: 1,
    borderColor: FEColors.border,
  },
  empText: {
    fontSize: 11,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  userContact: {
    fontSize: 12,
    color: FEColors.textMuted,
  },
  badgeWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
  },
  metaItem: {
    flex: 1,
    gap: 2,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: FEColors.textSubtle,
    letterSpacing: 0.4,
  },
  metaValue: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textPrimary,
  },
  reportingText: {
    fontSize: 12,
    color: FEColors.textMuted,
  },
  userActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  branchHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  potentialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: FEColors.muted,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
  },
  potentialLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  potentialValue: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  submoduleList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  submoduleCell: {
    width: '48%',
    backgroundColor: FEColors.background,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  smName: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  smPot: {
    fontSize: 13,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  emptyTitle: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  emptySub: {
    marginTop: 2,
    fontSize: 12,
    color: FEColors.textMuted,
    textAlign: 'center',
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textSecondary,
  },
  textInput: {
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: FEColors.textPrimary,
  },
  policyNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: FEColors.muted,
    padding: 10,
    borderRadius: FERadius.md,
    borderWidth: 1,
    borderColor: FEColors.border,
  },
  policyNoticeText: {
    flex: 1,
    fontSize: 12,
    color: FEColors.textSecondary,
    fontWeight: '500',
  },
  autoScopeHint: {
    fontSize: 12,
    color: FEColors.textMuted,
    backgroundColor: FEColors.muted,
    padding: 10,
    borderRadius: FERadius.md,
  },
  lockedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: FEColors.warningBg,
    borderWidth: 1,
    borderColor: FEColors.warningBorder,
    borderRadius: FERadius.md,
    padding: 10,
  },
  lockedText: {
    flex: 1,
    fontSize: 12,
    color: FEColors.warningText,
    fontWeight: '500',
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    borderRadius: FERadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownTriggerText: {
    fontSize: 13,
    fontWeight: '600',
    color: FEColors.textPrimary,
  },
  dropdownTriggerSub: {
    fontSize: 11,
    color: FEColors.textMuted,
    marginTop: 2,
  },
  dropdownMenu: {
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    borderRadius: FERadius.md,
    overflow: 'hidden',
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: FEColors.muted,
  },
  dropdownOptionActive: {
    backgroundColor: FEColors.primarySoftBg,
  },
  dropdownAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: FEColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownAvatarText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dropdownOptName: {
    fontSize: 13,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  dropdownOptMeta: {
    fontSize: 11,
    color: FEColors.textMuted,
  },
});
