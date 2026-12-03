import { resolveScopedAdminData, useSuperAdminStore } from '@/data/superAdminStore';
import { useAuth } from '@/store/authStore';
import { useMemo } from 'react';

/**
 * Returns live organization vs branch/submodule scoped views depending on whether
 * the signed-in user is SuperAdmin, Branch Admin (multi-branch/multi-module),
 * or Single Branch Admin (locked to 1 branch).
 */
export function useAdminScope() {
  const { user } = useAuth();
  const store = useSuperAdminStore();

  const scoped = useMemo(
    () => resolveScopedAdminData(store, user?.email),
    [store, user?.email],
  );

  return {
    store,
    authUser: user,
    ...scoped,
  };
}
