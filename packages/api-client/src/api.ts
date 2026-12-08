import { createApi, fetchBaseQuery, type FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import type { ApiError, HealthResponse } from '@zyvran/contracts';

/**
 * Base RTK Query API. Feature endpoints are injected in ./endpoints/*.
 * Requests go to `/api/v1` on the web origin; Next.js forwards them to the
 * NestJS API, so auth and cart cookies stay first-party.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1',
    credentials: 'include',
  }),
  tagTypes: [
    'Session',
    'Cart',
    'Checkout',
    'AccountOrders',
    'Order',
    'Addresses',
    'AdminDashboard',
    'AdminOrders',
    'AdminProducts',
    'AdminCategories',
    'Inventory',
    'PaymentProviders',
    'Settings',
    'Customers',
    'Staff',
    'Notifications',
  ],
  endpoints: (build) => ({
    getHealth: build.query<HealthResponse, void>({
      query: () => 'health',
    }),
  }),
});

export const { useGetHealthQuery } = api;

/** A readable message from any RTK Query error. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const e = error as FetchBaseQueryError | undefined;
  if (e && typeof e === 'object' && 'data' in e && e.data && typeof e.data === 'object') {
    const data = e.data as Partial<ApiError> & { details?: string[] };
    const msg = Array.isArray(data.message) ? data.message[0] : data.message;
    if (msg) return data.details?.length ? `${msg}: ${data.details.join('; ')}` : msg;
  }
  if (e && 'status' in e && e.status === 'FETCH_ERROR') return 'Cannot reach the server. Check your connection.';
  return fallback;
}

/** Field-level messages from a 400 validation error, keyed by dotted path. */
export function fieldErrors(error: unknown): Record<string, string> {
  const e = error as FetchBaseQueryError | undefined;
  const out: Record<string, string> = {};
  if (e && 'data' in e && e.data && typeof e.data === 'object') {
    const msg = (e.data as ApiError).message;
    for (const m of Array.isArray(msg) ? msg : []) {
      const i = m.indexOf(': ');
      if (i > 0) out[m.slice(0, i)] ??= m.slice(i + 2);
    }
  }
  return out;
}
