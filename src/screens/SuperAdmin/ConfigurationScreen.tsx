import {
  ActionButton,
  BottomSheetModal,
  CardSurface,
  FilterChip,
  ScreenHeader,
  SegmentedTabs,
  StatusPill,
} from '@/components/ui/MobilePrimitives';
import {
  ALL_CAPABILITY_PERMS,
  ALL_MOBILE_SCREENS,
  ALL_SUBMODULES,
  ALL_WEB_SCREENS,
  addLeadRuleOverride,
  createIncentivePlan,
  createRole,
  toggleIncentiveSwitch,
  updateLeadRuleDefault,
  updatePayoutSchedule,
  updateRoleConfig,
  type LeadRuleRecord,
  type RoleConfigRecord,
  type SubmoduleName,
} from '@/data/superAdminStore';
import { type OnboardingPolicyKind, type SystemRole } from '@/data/demoAccounts';
import { useAdminScope } from '@/hooks/useAdminScope';
import { FEColors, FERadius, FESpacing } from '@/theme/feTheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

type ConfigSection = 'roles' | 'incentives' | 'rules';

const SYSTEM_ROLES: SystemRole[] = [
  'Manager',
  'Team Lead',
  'Service Advisor',
  'PIC',
  'Finance',
  'Admin',
];

const POLICY_KINDS: OnboardingPolicyKind[] = [
  'branch_admin',
  'module_manager',
  'service_advisor',
  'pic',
  'generic',
];

export function ConfigurationScreen({
  initialSection = 'roles',
  hideHeaderBack = false,
}: {
  initialSection?: ConfigSection;
  hideHeaderBack?: boolean;
} = {}) {
  const router = useRouter();
  const {
    store,
    capabilities,
    roles: scopedRoles,
    branches: scopedBranches,
    submodules: scopedSubmodules,
    users: scopedUsers,
    incentiveSwitches: scopedSwitches,
    isSuperAdmin,
    liveRole,
    scopeTitle,
  } = useAdminScope();
  const [section, setSection] = useState<ConfigSection>(initialSection);

  const accessibleSections = useMemo(() => {
    const items: { key: ConfigSection; label: string }[] = [];
    if (capabilities.screens.roleManagement) items.push({ key: 'roles', label: 'Roles & Access' });
    if (capabilities.screens.incentiveConfig) items.push({ key: 'incentives', label: 'Incentive Plans' });
    if (capabilities.screens.leadRules) items.push({ key: 'rules', label: 'Lead Rules' });
    return items;
  }, [capabilities.screens.roleManagement, capabilities.screens.incentiveConfig, capabilities.screens.leadRules]);

  useEffect(() => {
    if (accessibleSections.length > 0 && !accessibleSections.some((s) => s.key === section)) {
      setSection(accessibleSections[0].key);
    }
  }, [accessibleSections, section]);

  // Roles & Access state
  const [selectedRoleId, setSelectedRoleId] = useState<number>(scopedRoles[1]?.id ?? scopedRoles[0]?.id ?? 1);
  const selectedRole: RoleConfigRecord | undefined = useMemo(
    () => scopedRoles.find((r) => r.id === selectedRoleId) ?? scopedRoles[0],
    [scopedRoles, selectedRoleId],
  );
  const [createRoleOpen, setCreateRoleOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newSystemRole, setNewSystemRole] = useState<SystemRole>('Team Lead');
  const [newPolicyKind, setNewPolicyKind] = useState<OnboardingPolicyKind>('generic');

  // Incentive Plans modal state
  const [createPlanOpen, setCreatePlanOpen] = useState(false);
  const [planDate, setPlanDate] = useState('2026-12-07');
  const [planNote, setPlanNote] = useState('');
  const [rateDraft, setRateDraft] = useState<Record<string, string>>({
    'SA:Insurance': '500',
    'SA:Dent': '350',
    'SA:Extended Warranty': '450',
    'SA:Battery': '300',
    'SA:FC': '250',
    'SA:Emission': '200',
    'BSA:Insurance': '200',
    'BSA:Dent': '150',
    'BSA:Extended Warranty': '180',
    'BSA:Battery': '120',
    'BSA:FC': '100',
    'BSA:Emission': '80',
  });
  const [switchBranchFilter, setSwitchBranchFilter] = useState<number>(0);

  // Lead Rules edit state
  const [editingRule, setEditingRule] = useState<LeadRuleRecord | null>(null);
  const [ruleDefaultDraft, setRuleDefaultDraft] = useState('');
  const [overrideScope, setOverrideScope] = useState('');
  const [overrideDays, setOverrideDays] = useState('14');

  useEffect(() => {
    if (!scopedRoles.some((r) => r.id === selectedRoleId) && scopedRoles[0]) {
      setSelectedRoleId(scopedRoles[0].id);
    }
  }, [scopedRoles, selectedRoleId]);

  const toggleArrayItem = <T extends string>(arr: T[], item: T): T[] =>
    arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];

  const handleTogglePlatform = (platform: 'web' | 'mobile') => {
    if (!selectedRole || selectedRole.locked) return;
    const next = toggleArrayItem(selectedRole.platforms, platform);
    if (next.length === 0) return;
    updateRoleConfig(selectedRole.id, { platforms: next });
  };

  const handleCreateRole = () => {
    if (!newRoleName.trim()) return;
    createRole({ name: newRoleName, systemRole: newSystemRole, policyKind: newPolicyKind });
    setNewRoleName('');
    setCreateRoleOpen(false);
  };

  const handleCreatePlan = () => {
    const rates: { roleName: string; submodule: SubmoduleName; amount: number }[] = ALL_SUBMODULES.flatMap(
      (sm) => [
        {
          roleName: 'Service Advisor',
          submodule: sm.name,
          amount: Number(rateDraft[`SA:${sm.name}`]) || 250,
        },
        {
          roleName: 'BSA',
          submodule: sm.name,
          amount: Number(rateDraft[`BSA:${sm.name}`]) || 120,
        },
      ],
    );
    createIncentivePlan({
      effectiveFrom: planDate.trim() || '2026-12-07',
      note: planNote,
      rates,
    });
    setPlanNote('');
    setCreatePlanOpen(false);
  };

  const openRuleModal = (rule: LeadRuleRecord) => {
    setEditingRule(rule);
    setRuleDefaultDraft(String(rule.defaultDays));
    setOverrideScope(`${scopedBranches[0]?.name ?? 'Branch'} / ${ALL_SUBMODULES[0].name}`);
    setOverrideDays(String(rule.defaultDays));
  };

  const handleSaveRuleDefault = () => {
    if (!editingRule) return;
    const days = Number(ruleDefaultDraft);
    if (!Number.isFinite(days) || days < 1) return;
    updateLeadRuleDefault(editingRule.key, days);
    setEditingRule(null);
  };

  const handleAddOverride = () => {
    if (!editingRule || !overrideScope.trim()) return;
    const days = Number(overrideDays);
    if (!Number.isFinite(days) || days < 1) return;
    addLeadRuleOverride(editingRule.key, overrideScope.trim(), days);
    setOverrideDays(String(editingRule.defaultDays));
  };

  const filteredSwitches = useMemo(() => {
    return scopedSwitches.filter((sw) =>
      switchBranchFilter === 0 ? true : sw.branchId === switchBranchFilter,
    );
  }, [scopedSwitches, switchBranchFilter]);

  const affectedRoleUsers = useMemo(() => {
    if (!selectedRole) return [];
    return scopedUsers.filter((u) => u.roleId === selectedRole.id);
  }, [scopedUsers, selectedRole]);

  return (
    <View style={styles.root}>
      <ScreenHeader
        title={hideHeaderBack || liveRole?.systemRole === 'Finance' ? 'Incentive Config' : 'Configuration Panel'}
        subtitle={
          hideHeaderBack || liveRole?.systemRole === 'Finance'
            ? 'Configure incentive plans & module switches'
            : isSuperAdmin
              ? 'Roles, incentives & lead governance'
              : `Scoped Config · ${scopeTitle}`
        }
        onBack={hideHeaderBack || liveRole?.systemRole === 'Finance' ? undefined : () => router.back()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {accessibleSections.length === 0 ? (
          <CardSurface>
            <Text style={styles.cardTitle}>Configuration Access Restricted</Text>
            <Text style={styles.cardSub}>You do not have permission to view configuration sections.</Text>
          </CardSurface>
        ) : (
          <SegmentedTabs<ConfigSection>
            value={section}
            onChange={setSection}
            items={accessibleSections}
          />
        )}

        {/* ── 1. ROLES & ACCESS ────────────────────────────────────────────────── */}
        {section === 'roles' && capabilities.screens.roleManagement ? (
          <>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionLabel}>SELECT ROLE ({scopedRoles.length})</Text>
              <ActionButton
                label="+ Create Role"
                variant="outline"
                onPress={() => setCreateRoleOpen(true)}
                style={{ paddingVertical: 6, paddingHorizontal: 10 }}
              />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {scopedRoles.map((role) => (
                <FilterChip
                  key={role.id}
                  label={role.locked ? `${role.name} (Locked)` : role.name}
                  active={selectedRole?.id === role.id}
                  onPress={() => setSelectedRoleId(role.id)}
                />
              ))}
            </ScrollView>

            {selectedRole ? (
              <>
                {selectedRole.locked ? (
                  <View style={styles.lockedBanner}>
                    <Ionicons name="lock-closed" size={16} color={FEColors.warningText} />
                    <Text style={styles.lockedText}>
                      SuperAdmin role is system-locked and always retains full organization access and permissions.
                    </Text>
                  </View>
                ) : null}

                <CardSurface style={{ gap: 12 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.cardTitle}>{selectedRole.name}</Text>
                      <Text style={styles.cardSub}>
                        Base system role: {selectedRole.systemRole} · Source: {selectedRole.source}
                      </Text>
                    </View>
                    <StatusPill
                      label={selectedRole.locked ? 'Locked' : selectedRole.policyKind}
                      tone={selectedRole.locked ? 'warning' : 'neutral'}
                    />
                  </View>

                  <View style={styles.impactBox}>
                    <Text style={styles.impactTitle}>
                      AFFECTED USERS ({affectedRoleUsers.length})
                    </Text>
                    <Text style={styles.impactBody}>
                      {affectedRoleUsers.length > 0
                        ? affectedRoleUsers.map((u) => `${u.name} (${u.empId})`).join(', ')
                        : 'No active users currently assigned to this role.'}
                    </Text>
                  </View>

                  {/* Platform Switches */}
                  <View style={styles.subSection}>
                    <Text style={styles.sectionLabel}>PLATFORM SURFACES</Text>
                    <View style={styles.switchRow}>
                      <Text style={styles.switchLabel}>Web Admin / Dashboard</Text>
                      <Switch
                        value={selectedRole.platforms.includes('web')}
                        onValueChange={() => handleTogglePlatform('web')}
                        disabled={selectedRole.locked}
                        trackColor={{ false: FEColors.borderStrong, true: FEColors.primary }}
                      />
                    </View>
                    <View style={styles.switchRow}>
                      <Text style={styles.switchLabel}>Mobile Field App</Text>
                      <Switch
                        value={selectedRole.platforms.includes('mobile')}
                        onValueChange={() => handleTogglePlatform('mobile')}
                        disabled={selectedRole.locked}
                        trackColor={{ false: FEColors.borderStrong, true: FEColors.primary }}
                      />
                    </View>
                  </View>

                  {/* Onboarding Scope */}
                  <View style={styles.subSection}>
                    <Text style={styles.sectionLabel}>ONBOARDING SCOPE POLICY</Text>
                    <View style={styles.scopeGrid}>
                      <View style={styles.scopeItem}>
                        <Text style={styles.scopeKey}>Branches</Text>
                        <Text style={styles.scopeVal}>{selectedRole.branchSelection}</Text>
                      </View>
                      <View style={styles.scopeItem}>
                        <Text style={styles.scopeKey}>Submodules</Text>
                        <Text style={styles.scopeVal}>{selectedRole.submoduleSelection}</Text>
                      </View>
                      <View style={styles.scopeItem}>
                        <Text style={styles.scopeKey}>Reporting</Text>
                        <Text style={styles.scopeVal}>{selectedRole.reportingPolicy}</Text>
                      </View>
                    </View>
                    {!selectedRole.locked ? (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                        {(['organization', 'multiple', 'single'] as const).map((bs) => (
                          <FilterChip
                            key={bs}
                            label={`Branch: ${bs}`}
                            active={selectedRole.branchSelection === bs}
                            onPress={() => updateRoleConfig(selectedRole.id, { branchSelection: bs })}
                          />
                        ))}
                      </ScrollView>
                    ) : null}
                  </View>

                  {/* Web Screens */}
                  <View style={styles.subSection}>
                    <Text style={styles.sectionLabel}>WEB SCREENS</Text>
                    <View style={styles.wrapRow}>
                      {ALL_WEB_SCREENS.map((scr) => {
                        const active = selectedRole.webScreens.includes(scr);
                        return (
                          <FilterChip
                            key={scr}
                            label={scr}
                            active={active}
                            disabled={selectedRole.locked}
                            onPress={() =>
                              updateRoleConfig(selectedRole.id, {
                                webScreens: toggleArrayItem(selectedRole.webScreens, scr),
                              })
                            }
                          />
                        );
                      })}
                    </View>
                  </View>

                  {/* Mobile Screens */}
                  <View style={styles.subSection}>
                    <Text style={styles.sectionLabel}>MOBILE SCREENS</Text>
                    <View style={styles.wrapRow}>
                      {ALL_MOBILE_SCREENS.map((scr) => {
                        const active = selectedRole.mobileScreens.includes(scr);
                        return (
                          <FilterChip
                            key={scr}
                            label={scr.replace('mobile.', '')}
                            active={active}
                            disabled={selectedRole.locked}
                            onPress={() =>
                              updateRoleConfig(selectedRole.id, {
                                mobileScreens: toggleArrayItem(selectedRole.mobileScreens, scr),
                              })
                            }
                          />
                        );
                      })}
                    </View>
                  </View>

                  {/* Capability Permissions */}
                  <View style={styles.subSection}>
                    <Text style={styles.sectionLabel}>CAPABILITY PERMISSIONS</Text>
                    <View style={styles.wrapRow}>
                      {ALL_CAPABILITY_PERMS.map((perm) => {
                        const active = selectedRole.permissions.includes(perm);
                        return (
                          <FilterChip
                            key={perm}
                            label={perm}
                            active={active}
                            disabled={selectedRole.locked}
                            onPress={() =>
                              updateRoleConfig(selectedRole.id, {
                                permissions: toggleArrayItem(selectedRole.permissions, perm),
                              })
                            }
                          />
                        );
                      })}
                    </View>
                  </View>
                </CardSurface>
              </>
            ) : null}
          </>
        ) : null}

        {/* ── 2. INCENTIVE PLANS & SWITCHES ────────────────────────────────────── */}
        {section === 'incentives' && capabilities.screens.incentiveConfig ? (
          <>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionLabel}>INCENTIVE RATE PLANS ({store.incentivePlans.length})</Text>
              {capabilities.incentivesConfigManage && (isSuperAdmin || liveRole?.systemRole === 'Finance') ? (
                <ActionButton
                  label="+ New Plan"
                  variant="outline"
                  onPress={() => setCreatePlanOpen(true)}
                  style={{ paddingVertical: 6, paddingHorizontal: 10 }}
                />
              ) : null}
            </View>

            {store.incentivePlans.map((plan) => (
              <CardSurface key={plan.id} style={{ gap: 10 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{plan.version}</Text>
                    <Text style={styles.cardSub}>Effective {plan.effectiveFrom} · {plan.note}</Text>
                  </View>
                  <StatusPill
                    label={plan.status.toUpperCase()}
                    tone={plan.status === 'active' ? 'emerald' : plan.status === 'scheduled' ? 'amber' : 'neutral'}
                  />
                </View>

                <View style={styles.ratesGrid}>
                  {plan.rates
                    .filter((r) => {
                      if (isSuperAdmin || liveRole?.systemRole === 'Finance') return true;
                      return scopedSubmodules.some((sm) => sm.name === r.submodule);
                    })
                    .map((r, idx) => (
                    <View key={`${r.roleName}-${r.submodule}-${idx}`} style={styles.rateBox}>
                      <Text style={styles.rateRole}>{r.roleName} · {r.submodule}</Text>
                      <Text style={styles.rateVal}>₹{r.amount}</Text>
                    </View>
                  ))}
                </View>
              </CardSurface>
            ))}

            {/* Payout Schedule */}
            <CardSurface style={{ gap: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={styles.sectionLabel}>PAYOUT SCHEDULE POLICY</Text>
                {!capabilities.incentivesScheduleManage ? (
                  <StatusPill label="Read-only" tone="neutral" />
                ) : null}
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {(['Monthly', 'Bi-Weekly'] as const).map((freq) => (
                  <FilterChip
                    key={freq}
                    label={freq}
                    active={store.payoutSchedule.frequency === freq}
                    disabled={!capabilities.incentivesScheduleManage}
                    onPress={() => updatePayoutSchedule(freq, store.payoutSchedule.autoPrepare)}
                  />
                ))}
              </View>
              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.switchLabel}>Auto-prepare accrual periods</Text>
                  <Text style={styles.cardSub}>Cutoff day {store.payoutSchedule.cutoffDay} each cycle</Text>
                </View>
                <Switch
                  value={store.payoutSchedule.autoPrepare}
                  disabled={!capabilities.incentivesScheduleManage}
                  onValueChange={(val) => updatePayoutSchedule(store.payoutSchedule.frequency, val)}
                  trackColor={{ false: FEColors.borderStrong, true: FEColors.primary }}
                />
              </View>
            </CardSurface>

            {/* Branch & Submodule Incentive Switches */}
            <Text style={styles.sectionLabel}>BRANCH / MODULE INCENTIVE SWITCHES</Text>
            {scopedBranches.length > 1 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                <FilterChip
                  label="All Scoped Branches"
                  active={switchBranchFilter === 0}
                  onPress={() => setSwitchBranchFilter(0)}
                />
                {scopedBranches.map((b) => (
                  <FilterChip
                    key={b.id}
                    label={b.name}
                    active={switchBranchFilter === b.id}
                    onPress={() => setSwitchBranchFilter(b.id)}
                  />
                ))}
              </ScrollView>
            ) : null}

            <CardSurface style={{ padding: 0, overflow: 'hidden' }}>
              {filteredSwitches.map((sw, index) => (
                <View
                  key={sw.id}
                  style={[
                    styles.switchItemRow,
                    index > 0 && { borderTopWidth: 1, borderTopColor: FEColors.border },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.switchLabel}>{sw.submodule}</Text>
                    <Text style={styles.cardSub}>{sw.branchName}</Text>
                  </View>
                  <Switch
                    value={sw.enabled}
                    onValueChange={() => toggleIncentiveSwitch(sw.id)}
                    disabled={!capabilities.incentivesConfigManage}
                    trackColor={{ false: FEColors.borderStrong, true: FEColors.primary }}
                  />
                </View>
              ))}
            </CardSurface>
          </>
        ) : null}

        {/* ── 3. LEAD RULES ────────────────────────────────────────────────────── */}
        {section === 'rules' && capabilities.screens.leadRules ? (
          <>
            <Text style={styles.sectionLabel}>ORGANIZATION WINDOWS & OVERRIDES</Text>
            {store.leadRules.map((rule) => (
              <CardSurface key={rule.key} style={{ gap: 10 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{rule.label}</Text>
                    <Text style={styles.cardSub}>{rule.help}</Text>
                  </View>
                  <StatusPill label={`${rule.defaultDays} days`} tone="indigo" />
                </View>

                {rule.overrides.length > 0 ? (
                  <View style={styles.subSection}>
                    <Text style={styles.sectionLabel}>BRANCH / SUBMODULE EXCEPTIONS</Text>
                    {rule.overrides.map((ov) => (
                      <View key={ov.id} style={styles.overrideRow}>
                        <Text style={styles.overrideScope}>{ov.scopeLabel}</Text>
                        <Text style={styles.overrideDays}>{ov.days}d</Text>
                      </View>
                    ))}
                  </View>
                ) : null}

                {rule.history.length > 0 ? (
                  <View style={styles.subSection}>
                    <Text style={styles.sectionLabel}>RECENT CHANGES</Text>
                    {rule.history.slice(0, 2).map((h) => (
                      <Text key={h.id} style={styles.historyLine}>
                        • {h.summary} ({h.at})
                      </Text>
                    ))}
                  </View>
                ) : null}

                <ActionButton
                  label="Edit Default & Exceptions"
                  variant="outline"
                  icon="create-outline"
                  onPress={() => openRuleModal(rule)}
                  style={{ paddingVertical: 8 }}
                />
              </CardSurface>
            ))}
          </>
        ) : null}
      </ScrollView>

      {/* Create Role Modal */}
      <BottomSheetModal
        visible={createRoleOpen}
        title="Create Custom Role"
        subtitle="Creates an explicit role with editable platform, screen & onboarding policies."
        onClose={() => setCreateRoleOpen(false)}
      >
        <View style={{ gap: 12 }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Role Display Name *</Text>
            <TextInput
              value={newRoleName}
              onChangeText={setNewRoleName}
              placeholder="e.g. Regional Warranty Auditor"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>System Role Template</Text>
            <View style={styles.wrapRow}>
              {SYSTEM_ROLES.map((sr) => (
                <FilterChip
                  key={sr}
                  label={sr}
                  active={newSystemRole === sr}
                  onPress={() => setNewSystemRole(sr)}
                />
              ))}
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Onboarding Policy Kind</Text>
            <View style={styles.wrapRow}>
              {POLICY_KINDS.map((pk) => (
                <FilterChip
                  key={pk}
                  label={pk}
                  active={newPolicyKind === pk}
                  onPress={() => setNewPolicyKind(pk)}
                />
              ))}
            </View>
          </View>
          <ActionButton
            label="Create Role"
            onPress={handleCreateRole}
            disabled={!newRoleName.trim()}
          />
        </View>
      </BottomSheetModal>

      {/* Create Incentive Plan Modal */}
      <BottomSheetModal
        visible={createPlanOpen}
        title="Create Incentive Plan"
        subtitle="Dates <= today activate immediately and archive the current plan."
        onClose={() => setCreatePlanOpen(false)}
      >
        <View style={{ gap: 12 }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Effective From (YYYY-MM-DD)</Text>
            <TextInput
              value={planDate}
              onChangeText={setPlanDate}
              placeholder="2026-12-10"
              style={styles.textInput}
            />
          </View>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Plan Note</Text>
            <TextInput
              value={planNote}
              onChangeText={setPlanNote}
              placeholder="e.g. Winter festive retention bonus"
              placeholderTextColor={FEColors.textSubtle}
              style={styles.textInput}
            />
          </View>
          <View style={styles.ratesInputGrid}>
            {Object.entries(rateDraft).map(([key, val]) => (
              <View key={key} style={styles.rateInputCell}>
                <Text style={styles.rateRole}>{key.replace(':', ' · ')}</Text>
                <TextInput
                  value={val}
                  onChangeText={(txt) => setRateDraft((prev) => ({ ...prev, [key]: txt }))}
                  keyboardType="numeric"
                  style={styles.compactInput}
                />
              </View>
            ))}
          </View>
          <ActionButton label="Publish Plan" onPress={handleCreatePlan} />
        </View>
      </BottomSheetModal>

      {/* Edit Lead Rule Modal */}
      <BottomSheetModal
        visible={!!editingRule}
        title={editingRule ? editingRule.label : 'Edit Lead Rule'}
        subtitle="Update org-wide window or add branch/submodule override."
        onClose={() => setEditingRule(null)}
      >
        <View style={{ gap: 14 }}>
          <View style={{ gap: 6 }}>
            <Text style={styles.fieldLabel}>Organization Default (Days)</Text>
            <TextInput
              value={ruleDefaultDraft}
              onChangeText={setRuleDefaultDraft}
              keyboardType="numeric"
              style={styles.textInput}
            />
            <ActionButton label="Save Default Window" onPress={handleSaveRuleDefault} />
          </View>

          <View style={[styles.subSection, { gap: 8 }]}>
            <Text style={styles.fieldLabel}>Add Branch / Submodule Override</Text>
            <TextInput
              value={overrideScope}
              onChangeText={setOverrideScope}
              placeholder="e.g. Indiranagar / Insurance"
              style={styles.textInput}
            />
            <TextInput
              value={overrideDays}
              onChangeText={setOverrideDays}
              keyboardType="numeric"
              placeholder="Days"
              style={styles.textInput}
            />
            <ActionButton
              label="+ Add Exception"
              variant="outline"
              onPress={handleAddOverride}
              disabled={!overrideScope.trim()}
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
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: FEColors.textMuted,
  },
  chipRow: {
    gap: 8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  lockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: FERadius.md,
    backgroundColor: FEColors.warningBg,
    borderWidth: 1,
    borderColor: FEColors.warningBorder,
  },
  lockedText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.warningText,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  cardSub: {
    fontSize: 12,
    color: FEColors.textMuted,
    marginTop: 2,
  },
  subSection: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: FEColors.border,
    gap: 8,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  switchItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  switchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: FEColors.textPrimary,
  },
  scopeGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  scopeItem: {
    flex: 1,
    backgroundColor: FEColors.muted,
    padding: 8,
    borderRadius: FERadius.sm,
    borderWidth: 1,
    borderColor: FEColors.border,
  },
  scopeKey: {
    fontSize: 10,
    fontWeight: '700',
    color: FEColors.textSubtle,
  },
  scopeVal: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textPrimary,
    marginTop: 2,
  },
  impactBox: {
    backgroundColor: FEColors.muted,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  impactTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: FEColors.textMuted,
    letterSpacing: 0.4,
  },
  impactBody: {
    fontSize: 12,
    fontWeight: '500',
    color: FEColors.textPrimary,
  },
  ratesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rateBox: {
    width: '48%',
    backgroundColor: FEColors.background,
    borderWidth: 1,
    borderColor: FEColors.border,
    borderRadius: FERadius.md,
    padding: 9,
  },
  rateRole: {
    fontSize: 11,
    fontWeight: '600',
    color: FEColors.textMuted,
  },
  rateVal: {
    fontSize: 14,
    fontWeight: '700',
    color: FEColors.textPrimary,
    marginTop: 2,
  },
  overrideRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: FEColors.muted,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: FERadius.sm,
  },
  overrideScope: {
    fontSize: 12,
    fontWeight: '600',
    color: FEColors.textSecondary,
  },
  overrideDays: {
    fontSize: 12,
    fontWeight: '700',
    color: FEColors.textPrimary,
  },
  historyLine: {
    fontSize: 12,
    color: FEColors.textMuted,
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
  ratesInputGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rateInputCell: {
    width: '48%',
    gap: 4,
  },
  compactInput: {
    backgroundColor: FEColors.surface,
    borderWidth: 1,
    borderColor: FEColors.borderStrong,
    borderRadius: FERadius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 13,
    color: FEColors.textPrimary,
  },
});
