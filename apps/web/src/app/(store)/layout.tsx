import type { ReactNode } from 'react';
import { StoreShell } from '@/containers/store-shell';
import { getCategories, getSettings } from '@/lib/server-api';

// Mock data changes at runtime, so storefront pages render per request.
export const dynamic = 'force-dynamic';

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <StoreShell settings={settings} categories={categories}>
      {children}
    </StoreShell>
  );
}
