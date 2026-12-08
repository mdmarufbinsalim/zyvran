import { notFound } from 'next/navigation';
import { cache } from 'react';
import type { CategoryNode, PublicStoreSettings } from '@zyvran/contracts';

/** Server-side reads from the API (public catalog data, for server rendering and SEO). */
const API_URL = (process.env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

export async function serverGet<T>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params ?? {})) if (v !== undefined && v !== '') qs.set(k, String(v));
  const url = `${API_URL}/api/v1/${path}${qs.size ? `?${qs}` : ''}`;
  // Mock data changes (stock, orders), so never cache.
  const res = await fetch(url, { cache: 'no-store' });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return res.json() as Promise<T>;
}

export const getSettings = cache(() => serverGet<PublicStoreSettings>('store/settings'));
export const getCategories = cache(() => serverGet<CategoryNode[]>('categories'));
