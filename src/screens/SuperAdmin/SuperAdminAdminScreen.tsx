import {
  addMockBranch,
  addMockOrgUser,
  addMockPurposeOfVisit,
  toggleMockPurposeOfVisit,
  toggleMockRolePlatform,
  updateMockLeadRule,
  updateMockOrgUser,
  useMobileMockStore,
  type MockOrgUser,
} from '@/data/mobileMockStore';
import { useAppTheme } from '@/styles';
import { BorderRadius, Spacing } from '@/theme';
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type AdminSubTab = 'onboarding' | 'config' | 'audit' | 'settings';

export function SuperAdminAdminScreen() {
  const { colors } = useAppTheme();
  const snap = useMobileMockStore();

  const [subTab, setSubTab] = useState<AdminSubTab>('onboarding');
  const [userSearch, setUserSearch] = useState('');
  const [auditFilter, setAuditFilter] = useState<string>('all');

  // Add Branch modal
  const [addBranchOpen, setAddBranchOpen] = useState(false);
  const [branchName, setBranchName] = useState('');

  // Add User modal
  const [addUserOpen, setAddUserOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRoleId, setNewUserRoleId] = useState<number>(14);
  const [newUserBranchId, setNewUserBranchId] = useState<number>(1);
  const [newUserReportingId, setNewUserReportingId] = useState<number | null>(355);

  // Edit User modal (role / branch / reporting manager)
  const [editingUser, setEditingUser] = useState<MockOrgUser | null>(null);
  const [editRoleId, setEditRoleId] = useState<number>(14);
  const [editBranchId, setEditBranchId] = useState<number>(1);
  const [editReportingId, setEditReportingId] = useState<number | null>(null);

  // Purpose of visit input
  const [newReason, setNewReason] = useState('');
  const [newVisibleTo, setNewVisibleTo] = useState<'Both' | 'SA' | 'BSA'>('Both');

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return snap.orgUsers.filter((u) => {
      if (!q) return true;
      return `${u.name} ${u.email} ${u.roleName} ${u.empId}`.toLowerCase().includes(q);
    });
  }, [snap.orgUsers, userSearch]);

  const tlCandidates = snap.orgUsers.filter(
    (u) => u.roleId === 16 && u.branchIds.includes(newUserBranchId),
  );
  const editTlCandidates = snap.orgUsers.filter(
    (u) =>
      u.userId !== editingUser?.userId &&
      (editRoleId === 14 ? u.roleId === 16 && u.branchIds.includes(editBranchId) : true),
  );

  const openEditUser = (u: MockOrgUser) => {
    setEditingUser(u);
    setEditRoleId(u.roleId);
    setEditBranchId(u.branchIds[0] ?? 1);
    setEditReportingId(u.reportingToId);
  };

  const handleSaveUserEdit = () => {
    if (!editingUser) return;
    updateMockOrgUser(editingUser.userId, {
      roleId: editRoleId,
      branchIds: [editBranchId],
      reportingToId: editReportingId,
    });
    setEditingUser(null);
  };

  const handleCreateUser = () => {
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    addMockOrgUser({
      name: newUserName,
      email: newUserEmail,
      roleId: newUserRoleId,
      branchIds: [newUserBranchId],
      reportingToId: newUserRoleId === 14 ? newUserReportingId : null,
    });
    setNewUserName('');
    setNewUserEmail('');
    setAddUserOpen(false);
  };

  const filteredAudit = snap.auditLogs.filter(
    (a) => auditFilter === 'all' || a.category === auditFilter,
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background.secondary }]}>
      <SafeAreaView style={{ backgroundColor: colors.header.background }} edges={['top']}>
        <View style={[styles.header, { backgroundColor: colors.header.background, borderBottomColor: colors.border.light }]}>
          <Text style={[styles.headerTitle, { color: colors.header.text }]}>Admin &amp; Configuration</Text>
          <Text style={[styles.headerSub, { color: colors.text.secondary }]}>
            Onboarding, Roles &amp; Lead Rules, Audit Log, Settings
          </Text>
        </View>
      </SafeAreaView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.subTabBar, { backgroundColor: colors.background.card, borderBottomColor: colors.border.light }]}>
        {(
          [
            { key: 'onboarding', label: 'Onboarding' },
            { key: 'config', label: 'Config & Rules' },
            { key: 'audit', label: 'Audit Log' },
            { key: 'settings', label: 'Settings' },
          ] as Array<{ key: AdminSubTab; label: string }>
        ).map((t) => {
          const active = subTab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => setSubTab(t.key)}
              style={[
                styles.subTab,
                active && { borderBottomWidth: 2, borderBottomColor: colors.brand.primary },
              ]}
            >
              <Text style={[styles.subTabText, { color: active ? colors.brand.primary : colors.text.secondary }]}>
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {subTab === 'onboarding' && (
          <>
            {/* Branches Section */}
            <View style={[styles.sectionHeader]}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                Branches ({snap.branches.length})
              </Text>
              <Pressable
                onPress={() => setAddBranchOpen(true)}
                style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
              >
                <Text style={styles.smallBtnText}>+ Add Branch</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.lg }}>
              {snap.branches.map((b) => (
                <View
                  key={b.id}
                  style={[styles.branchPillCard, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
                >
                  <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{b.name}</Text>
                  <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                    {b.qualifiedLeads} qual leads
                  </Text>
                </View>
              ))}
            </ScrollView>

            {/* Users Section */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                Team Members ({filteredUsers.length})
              </Text>
              <Pressable
                onPress={() => setAddUserOpen(true)}
                style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
              >
                <Text style={styles.smallBtnText}>+ Add User</Text>
              </Pressable>
            </View>

            <View style={[styles.searchBox, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Ionicons name="search-outline" size={16} color={colors.text.tertiary} />
              <TextInput
                value={userSearch}
                onChangeText={setUserSearch}
                placeholder="Search name, email, role..."
                placeholderTextColor={colors.text.tertiary}
                style={[styles.searchInput, { color: colors.text.primary }]}
              />
            </View>

            {filteredUsers.map((u) => {
              const branchNames = u.branchIds
                .map((id) => snap.branches.find((b) => b.id === id)?.name.replace('Nandi Toyota ', '') ?? `#${id}`)
                .join(', ');
              return (
                <Pressable
                  key={u.userId}
                  onPress={() => openEditUser(u)}
                  style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.cardTitle, { color: colors.text.primary }]}>
                        {u.name} · {u.roleName}
                      </Text>
                      <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                        {u.email} · Branch: {u.branchIds.length > 3 ? 'All Branches' : branchNames}
                      </Text>
                      <Text style={[styles.cardSub, { color: colors.text.tertiary }]}>
                        Reports To: {u.reportingToName ?? '—'}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 4 }}>
                      <View
                        style={[
                          styles.pill,
                          { backgroundColor: u.isActive ? '#D1FAE5' : '#F3F4F6' },
                        ]}
                      >
                        <Text style={[styles.pillText, { color: u.isActive ? '#047857' : '#6B7280' }]}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </Text>
                      </View>
                      <Text style={[styles.editLink, { color: colors.brand.primary }]}>Edit</Text>
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </>
        )}

        {subTab === 'config' && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text.primary, marginBottom: 8 }]}>
              Roles &amp; Platform Access
            </Text>
            {snap.roleConfigs.map((rc) => (
              <View
                key={rc.id}
                style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{rc.name}</Text>
                    <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                      {rc.branchPolicy} · {rc.permissionsCount} capabilities
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {(['web', 'mobile'] as const).map((plat) => {
                      const on = rc.platforms.includes(plat);
                      return (
                        <Pressable
                          key={plat}
                          disabled={rc.locked}
                          onPress={() => toggleMockRolePlatform(rc.id, plat)}
                          style={[
                            styles.platBadge,
                            {
                              backgroundColor: on ? colors.brand.primary : colors.background.tertiary,
                              opacity: rc.locked ? 0.6 : 1,
                            },
                          ]}
                        >
                          <Text style={{ fontSize: 10, fontWeight: '700', color: on ? '#FFFFFF' : colors.text.secondary }}>
                            {plat.toUpperCase()}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>
            ))}

            <Text style={[styles.sectionTitle, { color: colors.text.primary, marginTop: Spacing.md, marginBottom: 8 }]}>
              Organization Lead Rules
            </Text>
            {snap.leadRules.map((rule) => (
              <View
                key={rule.key}
                style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{rule.label}</Text>
                    <Text style={[styles.cardSub, { color: colors.text.secondary }]}>{rule.help}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Pressable
                      onPress={() => updateMockLeadRule(rule.key, rule.days - 1)}
                      style={[styles.stepBtn, { borderColor: colors.border.light }]}
                    >
                      <Text style={{ fontWeight: '700', color: colors.text.primary }}>-</Text>
                    </Pressable>
                    <Text style={[styles.cardTitle, { color: colors.brand.primary }]}>{rule.days}d</Text>
                    <Pressable
                      onPress={() => updateMockLeadRule(rule.key, rule.days + 1)}
                      style={[styles.stepBtn, { borderColor: colors.border.light }]}
                    >
                      <Text style={{ fontWeight: '700', color: colors.text.primary }}>+</Text>
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {subTab === 'audit' && (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
              {['all', 'payout', 'config', 'access', 'onboarding'].map((cat) => {
                const active = auditFilter === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setAuditFilter(cat)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.brand.primary : colors.background.card,
                        borderColor: active ? colors.brand.primary : colors.border.light,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? '#FFFFFF' : colors.text.primary }]}>
                      {cat.toUpperCase()}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {filteredAudit.map((entry) => (
              <View
                key={entry.id}
                style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{entry.actor}</Text>
                  <View style={[styles.pill, { backgroundColor: '#EEF2FF' }]}>
                    <Text style={[styles.pillText, { color: '#4338CA' }]}>{entry.category}</Text>
                  </View>
                </View>
                <Text style={[styles.cardSub, { color: colors.text.primary, marginTop: 4 }]}>
                  {entry.summary}
                </Text>
                <Text style={[styles.cardSub, { color: colors.text.tertiary }]}>{entry.at}</Text>
              </View>
            ))}
          </>
        )}

        {subTab === 'settings' && (
          <>
            <View style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}>
              <Text style={[styles.cardTitle, { color: colors.text.primary, marginBottom: 6 }]}>
                Add Purpose of Visit Reason
              </Text>
              <TextInput
                value={newReason}
                onChangeText={setNewReason}
                placeholder="e.g., Accidental Repair Estimate"
                placeholderTextColor={colors.text.tertiary}
                style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light, marginBottom: 8 }]}
              />
              <View style={styles.rowBetween}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  {(['Both', 'SA', 'BSA'] as const).map((v) => (
                    <Pressable
                      key={v}
                      onPress={() => setNewVisibleTo(v)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: newVisibleTo === v ? colors.brand.primary : colors.background.tertiary,
                          borderColor: colors.border.light,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '700', color: newVisibleTo === v ? '#FFFFFF' : colors.text.primary }}>
                        {v}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Pressable
                  onPress={() => {
                    addMockPurposeOfVisit(newReason, newVisibleTo);
                    setNewReason('');
                  }}
                  style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
                >
                  <Text style={styles.smallBtnText}>+ Add Reason</Text>
                </Pressable>
              </View>
            </View>

            {snap.purposeOfVisits.map((pov) => (
              <View
                key={pov.id}
                style={[styles.card, { backgroundColor: colors.background.card, borderColor: colors.border.light }]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.cardTitle, { color: colors.text.primary }]}>{pov.reason}</Text>
                    <Text style={[styles.cardSub, { color: colors.text.secondary }]}>
                      Visible to: {pov.visibleTo}
                    </Text>
                  </View>
                  <Switch
                    value={pov.isActive}
                    onValueChange={() => toggleMockPurposeOfVisit(pov.id)}
                    trackColor={{ false: '#CBD5E1', true: colors.brand.primary }}
                  />
                </View>
              </View>
            ))}
          </>
        )}
      </ScrollView>

      {/* Add Branch Modal */}
      <Modal visible={addBranchOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>New Branch</Text>
            <TextInput
              value={branchName}
              onChangeText={setBranchName}
              placeholder="e.g., Nandi Toyota Hebbal"
              placeholderTextColor={colors.text.tertiary}
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light, marginVertical: 10 }]}
            />
            <View style={styles.rowBetween}>
              <Pressable onPress={() => setAddBranchOpen(false)} style={{ padding: 8 }}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  addMockBranch(branchName, 500000);
                  setBranchName('');
                  setAddBranchOpen(false);
                }}
                style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
              >
                <Text style={styles.smallBtnText}>Create Branch</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add User Modal */}
      <Modal visible={addUserOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>Onboard User</Text>
            <TextInput
              value={newUserName}
              onChangeText={setNewUserName}
              placeholder="Full name"
              placeholderTextColor={colors.text.tertiary}
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light, marginTop: 8 }]}
            />
            <TextInput
              value={newUserEmail}
              onChangeText={setNewUserEmail}
              placeholder="Email address"
              placeholderTextColor={colors.text.tertiary}
              autoCapitalize="none"
              style={[styles.input, { color: colors.text.primary, borderColor: colors.border.light, marginTop: 8 }]}
            />
            <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Role</Text>
            <View style={styles.wrapRow}>
              {[
                { id: 14, label: 'Service Advisor' },
                { id: 16, label: 'Team Lead (1 Branch)' },
                { id: 6, label: 'Primary PIC' },
              ].map((r) => (
                <Pressable
                  key={r.id}
                  onPress={() => setNewUserRoleId(r.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: newUserRoleId === r.id ? colors.brand.primary : colors.background.tertiary,
                      borderColor: colors.border.light,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 11, fontWeight: '600', color: newUserRoleId === r.id ? '#FFFFFF' : colors.text.primary }}>
                    {r.label}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Branch (Single)</Text>
            <View style={styles.wrapRow}>
              {snap.branches.slice(0, 3).map((b) => (
                <Pressable
                  key={b.id}
                  onPress={() => setNewUserBranchId(b.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: newUserBranchId === b.id ? colors.brand.primary : colors.background.tertiary,
                      borderColor: colors.border.light,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 11, fontWeight: '600', color: newUserBranchId === b.id ? '#FFFFFF' : colors.text.primary }}>
                    {b.name.replace('Nandi Toyota ', '')}
                  </Text>
                </Pressable>
              ))}
            </View>
            {newUserRoleId === 14 && (
              <>
                <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
                  Reporting Manager (Team Lead)
                </Text>
                <View style={styles.wrapRow}>
                  {tlCandidates.map((tl) => (
                    <Pressable
                      key={tl.userId}
                      onPress={() => setNewUserReportingId(tl.userId)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: newUserReportingId === tl.userId ? colors.brand.primary : colors.background.tertiary,
                          borderColor: colors.border.light,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 11, fontWeight: '600', color: newUserReportingId === tl.userId ? '#FFFFFF' : colors.text.primary }}>
                        {tl.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
            <View style={[styles.rowBetween, { marginTop: 12 }]}>
              <Pressable onPress={() => setAddUserOpen(false)} style={{ padding: 8 }}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleCreateUser}
                style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
              >
                <Text style={styles.smallBtnText}>Save User</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit User Modal (Role / Branch / Reporting Manager) */}
      <Modal visible={!!editingUser} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
              Edit {editingUser?.name}
            </Text>
            <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>Branch</Text>
            <View style={styles.wrapRow}>
              {snap.branches.slice(0, 4).map((b) => (
                <Pressable
                  key={b.id}
                  onPress={() => setEditBranchId(b.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: editBranchId === b.id ? colors.brand.primary : colors.background.tertiary,
                      borderColor: colors.border.light,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 11, fontWeight: '600', color: editBranchId === b.id ? '#FFFFFF' : colors.text.primary }}>
                    {b.name.replace('Nandi Toyota ', '')}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={[styles.inputLabel, { color: colors.text.secondary }]}>
              Reporting Manager
            </Text>
            <View style={styles.wrapRow}>
              {editTlCandidates.slice(0, 5).map((mgr) => (
                <Pressable
                  key={mgr.userId}
                  onPress={() => setEditReportingId(mgr.userId)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: editReportingId === mgr.userId ? colors.brand.primary : colors.background.tertiary,
                      borderColor: colors.border.light,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 11, fontWeight: '600', color: editReportingId === mgr.userId ? '#FFFFFF' : colors.text.primary }}>
                    {mgr.name}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={[styles.rowBetween, { marginTop: 12 }]}>
              <Pressable onPress={() => setEditingUser(null)} style={{ padding: 8 }}>
                <Text style={[styles.cardSub, { color: colors.text.secondary }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveUserEdit}
                style={[styles.smallBtn, { backgroundColor: colors.brand.primary }]}
              >
                <Text style={styles.smallBtnText}>Save Changes</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, borderBottomWidth: 1 },
  headerTitle: { fontSize: 17, fontWeight: '700' },
  headerSub: { fontSize: 11, marginTop: 2 },
  subTabBar: { flexGrow: 0, borderBottomWidth: 1 },
  subTab: { paddingHorizontal: 14, paddingVertical: 11 },
  subTabText: { fontSize: 12, fontWeight: '700' },
  scrollContent: { padding: Spacing.lg, paddingBottom: Spacing['2xl'] },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 14, fontWeight: '700' },
  smallBtn: { borderRadius: BorderRadius.md, paddingHorizontal: 12, paddingVertical: 6 },
  smallBtnText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  branchPillCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginRight: 8,
    minWidth: 145,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 38,
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontSize: 13 },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 13, fontWeight: '700' },
  cardSub: { fontSize: 11, marginTop: 2 },
  pill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  pillText: { fontSize: 10, fontWeight: '700' },
  editLink: { fontSize: 11, fontWeight: '700' },
  platBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5 },
  stepBtn: { width: 26, height: 26, borderRadius: 6, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5, marginRight: 6, marginBottom: 6 },
  chipText: { fontSize: 11, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: BorderRadius.md, paddingHorizontal: 10, paddingVertical: 8, fontSize: 13 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: Spacing.lg },
  modalCard: { borderRadius: BorderRadius.xl, padding: Spacing.lg },
  modalTitle: { fontSize: 16, fontWeight: '700' },
  inputLabel: { fontSize: 12, fontWeight: '600', marginTop: 10, marginBottom: 6 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap' },
});
