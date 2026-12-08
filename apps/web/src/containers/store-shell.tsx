'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { toast } from 'sonner';
import type { CategoryNode, PublicStoreSettings } from '@zyvran/contracts';
import { useGetCartQuery, useGetSessionQuery, useLogoutMutation } from '@zyvran/api-client';
import { template } from '@/template';

/** Connects the template's layout to the session and cart. */
export function StoreShell({ settings, categories, children }: { settings: PublicStoreSettings; categories: CategoryNode[]; children: ReactNode }) {
  const router = useRouter();
  const { data: session } = useGetSessionQuery();
  const { data: cart } = useGetCartQuery();
  const [logout] = useLogoutMutation();
  const { Layout } = template;
  return (
    <Layout
      settings={settings}
      categories={categories}
      cartCount={cart?.itemCount ?? 0}
      user={session?.user ?? null}
      onSignOut={async () => {
        await logout();
        toast('Signed out');
        router.push('/');
        router.refresh();
      }}
    >
      {children}
    </Layout>
  );
}
