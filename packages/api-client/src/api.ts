import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { HealthResponse } from '@zyvran/contracts';

/**
 * Base RTK Query API. Feature endpoints are added with `api.injectEndpoints`.
 * Requests go to `/api/v1` on the web origin; Next.js forwards them to the
 * NestJS API, so auth cookies stay first-party.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/v1',
    credentials: 'include',
  }),
  tagTypes: [],
  endpoints: (build) => ({
    getHealth: build.query<HealthResponse, void>({
      query: () => 'health',
    }),
  }),
});

export const { useGetHealthQuery } = api;
