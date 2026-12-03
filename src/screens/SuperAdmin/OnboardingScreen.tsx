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
  updateUser,
  type OrgUserRecord,
  type RoleConfigRecord,
  type SubmoduleName,
} from '@/data/superAdminStore';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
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

export function OnboardingScreen() {
  const {
    isSuperAdmin,
    scopeTitle,
    branches: scopedBranches,
    submodules: scopedSubmodules,
    users: scopedUsers,
    roles: scopedRoles,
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

  const managerCandidates = useMemo(() => {
    return scopedUsers.filter(
      (u) => u.systemRole === 'Manager' || u.systemRole === 'Team Lead',
    );
  }, [scopedUsers]);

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
    const defaultRole = scopedRoles.find((r) => r.systemRole === 'Service Advisor') ?? scopedRoles[0];
    setUName('');
    setUEmail('');
    setUPhone('+9198450');
    setURoleId(defaultRole?.id ?? 1);
    setUBranchIds(
      defaultRole?.branchSelection === 'organization'
        ? scopedBranches.map((b) => b.id)
        : [scopedBranches[0]?.id ?? 1],
    );
    setUSubmodules(
      defaultRole?.submoduleSelection === 'all'
        ? scopedSubmodules.map((s) => s.name)
        : [scopedSubmodules[0]?.name ?? 'Insurance'],
    );
    setUReportingTo(managerCandidates[0]?.name ?? null);
    setAddUserOpen(true);
  };

  const handleSelectAddRole = (role: RoleConfigRecord) => {
    setURoleId(role.id);
    if (role.branchSelection === 'organization') {
      setUBranchIds(scopedBranches.map((b) => b.id));
    } else if (role.branchSelection === 'single') {
      setUBranchIds([uBranchIds[0] ?? scopedBranches[0]?.id ?? 1]);
    } else if (uBranchIds.length === 0) {
      setUBranchIds([scopedBranches[0]?.id ?? 1]);
    }

    if (role.submoduleSelection === 'all') {
      setUSubmodules(scopedSubmodules.map((s) => s.name));
    } else if (role.submoduleSelection === 'fixed') {
      setUSubmodules([scopedSubmodules[0]?.name ?? 'Insurance']);
    } else if (role.submoduleSelection === 'none') {
      setUSubmodules([]);
    } else if (uSubmodules.length === 0) {
      setUSubmodules([scopedSubmodules[0]?.name ?? 'Insurance']);
    }

    if (role.reportingPolicy === 'none' || role.reportingPolicy === 'caller') {
      setUReportingTo(null);
    } else {
      setUReportingTo(managerCandidates[0]?.name ?? null);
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
    if (role.submoduleSelection === 'all') {
      setEditSubmodules(scopedSubmodules.map((s) => s.name));
    } else if (role.submoduleSelection === 'fixed') {
      setEditSubmodules([editSubmodules[0] ?? scopedSubmodules[0]?.name ?? 'Insurance']);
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
    if (selectedEditRole?.systemRole === 'Service Advisor') return;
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

  return (
    <View style={styles.root}>
      <ScreenHeader
        title="Team & Onboarding"
        subtitle={isSuperAdmin ? 'Nikhil Toyota · Branches & workforce access' : `Scoped Team · ${scopeTitle}`}
        rightAction={
          activeTab === 'users' || isSuperAdmin ? (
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
                              : 'Org-level'}
                        </Text>
                      </View>
                    </View>

                    {u.reportingToName ? (
                      <Text style={styles.reportingText}>
                        Reports to <Text style={{ fontWeight: '700', color: FEColors.textPrimary }}>{u.reportingToName}</Text>
                      </Text>
                    ) : null}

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
              {scopedRoles.map((r) => (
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
                Policy: {selectedAddRole.branchSelection} branch · {selectedAddRole.submoduleSelection} submodule · reporting: {selectedAddRole.reportingPolicy}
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
                    : 'Assigned Branch (Single)'}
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
          ) : selectedAddRole?.submoduleSelection === 'none' ? null : (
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

          {selectedAddRole && (selectedAddRole.reportingPolicy === 'team_lead' || selectedAddRole.reportingPolicy === 'module_manager') ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Reporting Manager</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {managerCandidates.map((m) => (
                  <FilterChip
                    key={m.userId}
                    label={`${m.name} (${m.roleName})`}
                    active={uReportingTo === m.name}
                    onPress={() => setUReportingTo(m.name)}
                  />
                ))}
              </ScrollView>
            </View>
          ) : null}

          <ActionButton
            label="Complete Onboarding"
            onPress={handleCreateUser}
            disabled={!uName.trim() || !uEmail.trim()}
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
              {scopedRoles.map((r) => (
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
              <Text style={styles.fieldLabel}>Branch Access ({selectedEditRole?.branchSelection ?? 'multiple'})</Text>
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

          {selectedEditRole?.submoduleSelection !== 'all' && selectedEditRole?.submoduleSelection !== 'none' ? (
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
            {selectedEditRole?.systemRole === 'Service Advisor' ? (
              <View style={styles.lockedBox}>
                <Ionicons name="lock-closed-outline" size={15} color={FEColors.warningText} />
                <Text style={styles.lockedText}>
                  Single-role policy: Additional roles cannot be added to Service Advisor accounts.
                </Text>
              </View>
            ) : (
              <View style={styles.wrapRow}>
                {ADDITIONAL_ROLE_CANDIDATES.filter((rn) => rn !== selectedEditRole?.name).map((rn) => (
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

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Reporting To</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              <FilterChip
                label="None"
                active={!editReportingTo}
                onPress={() => setEditReportingTo(null)}
              />
              {managerCandidates
                .filter((m) => m.userId !== editingUser?.userId)
                .map((m) => (
                  <FilterChip
                    key={m.userId}
                    label={m.name}
                    active={editReportingTo === m.name}
                    onPress={() => setEditReportingTo(m.name)}
                  />
                ))}
            </ScrollView>
          </View>

          <ActionButton label="Save Changes" onPress={handleSaveUserEdit} />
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
});
