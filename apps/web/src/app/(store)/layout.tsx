import type { ReactNode } from 'react';
import { storeInfo } from '@/config';
import { template } from '@/template';

/** Storefront routes render through the active template. */
export default function StoreLayout({ children }: { children: ReactNode }) {
  const { Layout } = template;
  return <Layout store={storeInfo}>{children}</Layout>;
}
