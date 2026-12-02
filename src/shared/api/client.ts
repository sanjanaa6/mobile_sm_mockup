/**
 * In-memory Mock HTTP Client for mobile_mockup.
 * Serves all existing /mobile/* endpoints using mobileMockStore without requiring a live server.
 */

import {
  buildVehicleLookup,
  getMobileMockSnapshot,
  MOCK_VEHICLES,
  submitSaVisitToStore,
} from '@/data/mobileMockStore';
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';

export const apiClient: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

function handleMockGet(url: string, config?: AxiosRequestConfig): unknown {
  const params = (config?.params ?? {}) as Record<string, unknown>;
  const snap = getMobileMockSnapshot();
  const active = snap.activeAccount;

  if (url === '/mobile/profile') {
    return {
      success: true,
      data: {
        id: active.userId,
        name: active.displayName || 'User',
        email: active.email || '',
        emp_id: active.empId,
        phone_number: active.phoneNumber,
        organization_name: 'Nandi Toyota',
        roles: [active.roleTitle],
      },
    };
  }

  if (url === '/mobile/vehicles/search') {
    const q = String(params.q ?? '').trim().toUpperCase();
    const limit = Number(params.limit ?? 5);
    const items = MOCK_VEHICLES.filter(
      (v) =>
        v.registration_number.includes(q) ||
        v.model.toUpperCase().includes(q),
    )
      .slice(0, limit)
      .map((v) => ({
        registration_number: v.registration_number,
        model: v.model,
      }));
    return {
      success: true,
      data: items,
      meta: { hasMore: false },
    };
  }

  if (url.startsWith('/mobile/leads/by-vehicle/')) {
    const clean = decodeURIComponent(url.replace('/mobile/leads/by-vehicle/', '').split('/')[0]).toUpperCase();
    const lookup = buildVehicleLookup(clean);
    if (url.endsWith('/history')) {
      return {
        success: true,
        data: [],
      };
    }
    return {
      success: true,
      data: {
        vehicle: lookup.vehicle,
        batch_date: new Date().toISOString().slice(0, 10),
        leads: lookup.leads,
        total_leads: lookup.leads.length,
      },
    };
  }

  if (url === '/mobile/leaderboard') {
    const period = (params.period as 'daily' | 'weekly' | 'monthly') ?? 'monthly';
    const mult = period === 'daily' ? 0.12 : period === 'weekly' ? 0.35 : 1;
    const rows = [...snap.saTeam]
      .sort((a, b) => b.generatedRevenue - a.generatedRevenue)
      .map((sa, idx) => ({
        rank: idx + 1,
        user_id: sa.userId,
        name: sa.name,
        leads_created: Math.max(1, Math.round(sa.generatedLeads * mult)),
        leads_confirmed: Math.max(1, Math.round(sa.convertedLeads * mult)),
        leads_qualified: Math.max(1, Math.round(sa.qualifiedLeads * mult)),
        leads_opened: Math.max(2, Math.round(sa.generatedLeads * mult)),
        actual_revenue: Math.round(sa.generatedRevenue * mult),
        estimated_revenue: Math.round(sa.qualifiedRevenue * mult),
        is_me: sa.userId === active.userId,
      }));
    return {
      success: true,
      data: {
        period,
        date_range: { from: '2026-12-01', to: '2026-12-02' },
        total_sas: rows.length,
        leaderboard: rows,
      },
    };
  }

  if (url === '/mobile/branch-stats') {
    const period = (params.period as 'daily' | 'weekly' | 'monthly') ?? 'monthly';
    const mult = period === 'daily' ? 0.12 : period === 'weekly' ? 0.35 : 1;
    const branchId = active.branchId || 1;
    const branchSas = snap.saTeam.filter((s) => s.branchId === branchId);
    const saCount = branchSas.reduce((s, r) => s + r.generatedLeads, 0) || 107;
    const qualCount = branchSas.reduce((s, r) => s + r.qualifiedLeads, 0) || 73;
    const convCount = branchSas.reduce((s, r) => s + r.convertedLeads, 0) || 40;
    const qualRev = branchSas.reduce((s, r) => s + r.qualifiedRevenue, 0) || 1160000;
    const convRev = branchSas.reduce((s, r) => s + r.generatedRevenue, 0) || 649000;
    return {
      success: true,
      data: {
        period,
        date_range: { from: '2026-12-01', to: '2026-12-02' },
        branch_id: branchId,
        stats: {
          ai_captured_leads: Math.round(42 * mult),
          sa_captured_leads: Math.round(saCount * mult),
          total_qualified_leads: Math.round(qualCount * mult),
          total_converted_leads: Math.round(convCount * mult),
          qualified_revenue: Math.round(qualRev * mult),
          converted_revenue: Math.round(convRev * mult),
        },
      },
    };
  }

  if (url === '/mobile/user-stats') {
    const sa = snap.saTeam.find((s) => s.userId === active.userId) ?? snap.saTeam[0];
    return {
      success: true,
      data: {
        date: new Date().toISOString().slice(0, 10),
        leads_captured: sa?.generatedLeads ?? 34,
        leads_confirmed: sa?.convertedLeads ?? 15,
        leads_opened: sa?.generatedLeads ?? 34,
        leads_qualified: sa?.qualifiedLeads ?? 25,
        lead_capture_incentive: sa?.incentiveAccrued ?? 2650,
        revenue_generated: sa?.generatedRevenue ?? 242500,
      },
    };
  }

  if (url === '/mobile/modules') {
    return {
      success: true,
      data: [
        { id: 1, name: 'ClickDent' },
        { id: 2, name: 'ClickPolicy' },
        { id: 7, name: 'VAS' },
      ],
    };
  }

  return { success: true, data: {} };
}

function handleMockPost(url: string, data?: unknown): unknown {
  const payload = (data ?? {}) as Record<string, any>;

  if (url === '/mobile/vehicles/lookup') {
    const regNo = String(payload.registration_number ?? payload.registrationNumber ?? 'KA01MN4821');
    return {
      success: true,
      data: buildVehicleLookup(regNo),
    };
  }

  if (url === '/mobile/leads/submit') {
    const readField = (key: string): unknown => {
      if (typeof FormData !== 'undefined' && data instanceof FormData) {
        return data.get(key);
      }
      return payload[key];
    };
    const rawConverted = readField('convert_submodules');
    let converted: string[] = [];
    if (Array.isArray(rawConverted)) {
      converted = rawConverted as string[];
    } else if (typeof rawConverted === 'string') {
      try {
        const parsed = JSON.parse(rawConverted);
        if (Array.isArray(parsed)) converted = parsed;
      } catch {
        converted = [];
      }
    }
    const purpose = readField('purpose_of_visit');
    const regNo = readField('registration_number');
    const hasDent = readField('has_dent_images') === 'true' || readField('has_dent_images') === true;

    const created = submitSaVisitToStore({
      registrationNumber: String(regNo ?? 'KA01MN4821'),
      purposeOfVisit: typeof purpose === 'string' ? purpose : undefined,
      convertSubmodules: converted,
      hasDentImages: hasDent || converted.includes('Dent'),
    });
    const results = created.map((l) => ({
      submodule: l.submodule,
      outcome: 'created' as const,
      lead_id: l.id,
      status: l.status,
    }));
    return {
      success: true,
      data: {
        rc_available: true,
        leads_created: results.length,
        results,
      },
    };
  }

  return { success: true, data: { id: Date.now(), ...payload } };
}

export const http = {
  get: async <T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> =>
    handleMockGet(url, config) as T,

  post: async <T = unknown>(
    url: string,
    data?: unknown,
    _config?: AxiosRequestConfig,
  ): Promise<T> => handleMockPost(url, data) as T,

  put: async <T = unknown>(
    _url: string,
    data?: unknown,
    _config?: AxiosRequestConfig,
  ): Promise<T> => ({ success: true, data } as T),

  patch: async <T = unknown>(
    _url: string,
    data?: unknown,
    _config?: AxiosRequestConfig,
  ): Promise<T> => ({ success: true, data } as T),

  delete: async <T = unknown>(_url: string, _config?: AxiosRequestConfig): Promise<T> =>
    ({ success: true, data: null } as T),
};
