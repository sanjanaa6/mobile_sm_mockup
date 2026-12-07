import { resolveScopedAdminData, useSuperAdminStore } from '@/data/superAdminStore';
import { useAuth } from '@/store/authStore';
import { useMemo } from 'react';

/**
 * Resolves live store data scoped strictly to the signed-in Service Advisor:
 * - Single mandatory branch
 * - No module restriction (all submodules active in that branch)
 * - Reporting Manager (selected Team Lead)
 * - Live SuperAdmin rate plans, branch switches, visit reasons & mobile screen visibility
 */
export function useServiceAdvisorScope() {
  const { user } = useAuth();
  const store = useSuperAdminStore();

  return useMemo(() => {
    const cleanEmail = user?.email?.trim().toLowerCase() ?? '';
    const liveUser = store.users.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.userId === user?.id,
    );
    const liveRole = liveUser
      ? store.roles.find((r) => r.id === liveUser.roleId)
      : store.roles.find((r) => r.systemRole === 'Service Advisor');

    const branchId = liveUser?.branchIds[0] ?? 1;
    const branch = store.branches.find((b) => b.id === branchId) ?? store.branches[0];
    const branchShortName = branch?.name.replace('Nandi Toyota ', '') ?? 'Hosur Road';

    const mobileEnabled = liveRole ? liveRole.platforms.includes('mobile') : true;
    const mobileSet = new Set(liveRole?.mobileScreens ?? []);
    const screenEnabled = {
      dashboard: mobileEnabled && (mobileSet.size === 0 || mobileSet.has('mobile.dashboard')),
      leaderboard: mobileEnabled && (mobileSet.size === 0 || mobileSet.has('mobile.leaderboard')),
      incentives: mobileEnabled && (mobileSet.size === 0 || mobileSet.has('mobile.incentives')),
      profile: mobileEnabled && (mobileSet.size === 0 || mobileSet.has('mobile.profile')),
    };

    const actorName = liveUser?.name ?? user?.name ?? 'Darshan V L';
    const branchLeads = store.leads.filter((l) => l.branchId === branchId);
    const myLeads = branchLeads.filter((l) => l.createdBy === actorName);

    const activePlan = store.incentivePlans.find((p) => p.status === 'active');
    const saRates =
      activePlan?.rates.filter((r) => r.roleName === 'Service Advisor' || r.roleName === 'SA') ?? [];
    const branchSwitches = store.incentiveSwitches.filter((sw) => sw.branchId === branchId);

    const myPayout = store.payoutPeople.find(
      (p) => (liveUser && p.userId === liveUser.userId) || p.name === actorName,
    );

    const visitReasons = store.purposeOfVisits.filter(
      (pv) => pv.isActive && (pv.visibleTo === 'Both' || pv.visibleTo === 'SA'),
    );

    // Peer Service Advisors in the same branch for Leaderboard
    const branchAdvisors = store.users.filter(
      (u) => u.isActive && u.systemRole === 'Service Advisor' && u.branchIds.includes(branchId),
    );

    const teamLeads = store.users.filter(
      (u) => u.isActive && u.systemRole === 'Team Lead' && u.branchIds.includes(branchId),
    );

    const resolved = resolveScopedAdminData(store, user?.email);

    return {
      store,
      authUser: user,
      liveUser,
      liveRole,
      branch,
      branchId,
      branchShortName,
      mobileEnabled,
      screenEnabled,
      myLeads,
      branchLeads,
      activePlan,
      saRates,
      branchSwitches,
      myPayout,
      visitReasons,
      branchAdvisors,
      teamLeads,
      scopedAdminFallback: resolved,
    };
  }, [store, user]);
}
