import { QueryClient } from '@tanstack/react-query';

/**
 * React Query Client Configuration
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

/**
 * Query Keys - Organized by feature
 */
export const queryKeys = {
  auth: {
    user: ['auth', 'user'] as const,
    profile: ['auth', 'profile'] as const,
  },
  
  vehicles: {
    all: ['vehicles'] as const,
    search: (query: string) => ['vehicles', 'search', query] as const,
    detail: (regNo: string) => ['vehicles', 'detail', regNo] as const,
    byId: (id: number) => ['vehicles', 'byId', id] as const,
  },
  
  leads: {
    all: ['leads'] as const,
    byVehicle: (regNo: string) => ['leads', 'byVehicle', regNo] as const,
    byId: (id: number) => ['leads', 'byId', id] as const,
  },
  
  modules: {
    all: ['modules'] as const,
    submodules: (moduleId: number) => ['modules', 'submodules', moduleId] as const,
  },
  
  leaderboard: {
    all: ['leaderboard'] as const,
  },
} as const;
