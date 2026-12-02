/**
 * API Endpoints
 * Single source of truth for every path the app calls.
 * Note: the Axios baseURL in client.ts already includes /api,
 * so all paths here start with /mobile/...
 */

export const API_ENDPOINTS = {
  profile: {
    get:    '/mobile/profile',
    update: '/mobile/profile',
  },

  vehicles: {
    search:  '/mobile/vehicles/search',
    /** POST — Check Status: fresh RC Pro lookup + preview, creates no leads */
    lookup:  '/mobile/vehicles/lookup',
    byPlate: (plate: string) => `/mobile/vehicles/${encodeURIComponent(plate)}`,
  },

  leads: {
    /** POST   — create lead */
    all:          '/mobile/leads',
    /** POST   — create the visit's leads from the Check Status lookup (images optional) */
    submit:       '/mobile/leads/submit',
    /** GET    — check lead existence */
    check:        '/mobile/leads/check',
    /** GET    — recommended leads */
    recommended:  '/mobile/leads/recommended',
    /** GET    — all leads for a vehicle */
    byVehicle:    (regNo: string) => `/mobile/leads/by-vehicle/${encodeURIComponent(regNo)}`,
    /** GET    — lead history for a vehicle */
    history:      (regNo: string) => `/mobile/leads/by-vehicle/${encodeURIComponent(regNo)}/history`,
    /** POST   — auto-create a manual lead when vehicle is new */
    createManual: (regNo: string) => `/mobile/leads/by-vehicle/manual/${encodeURIComponent(regNo)}`,
    /** GET / PUT / DELETE — single lead */
    byId:         (id: number)    => `/mobile/leads/${id}`,
    /** POST   — upload dent images to an existing lead */
    dentImages:   (id: number)    => `/mobile/leads/${id}/dent-images`,
    /** POST   — upload manual dent images (no existing lead required) */
    uploadDent:   (regNo: string) => `/mobile/leads/manual-dent-upload/${encodeURIComponent(regNo)}`,
  },

  modules: {
    all:        '/mobile/modules',
    submodules: (moduleId: number) => `/mobile/modules/${moduleId}/submodules`,
  },

  leaderboard: {
    get: '/mobile/leaderboard',
  },

  branchStats: {
    get: '/mobile/branch-stats',
  },

  userStats: {
    get: '/mobile/user-stats',
  },
} as const;
