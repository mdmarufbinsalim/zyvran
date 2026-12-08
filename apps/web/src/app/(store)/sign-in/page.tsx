import type { Metadata } from 'next';
import { getSettings } from '@/lib/server-api';
import { template } from '@/template';

export const metadata: Metadata = { title: 'Sign in' };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const settings = await getSettings();
  const next = (await searchParams).next;
  const safeNext = next && /^\/(?!\/)/.test(next) ? next : undefined;
  const href = (as: string, fallback: string) => `/api/v1/auth/google?as=${as}&redirect=${encodeURIComponent(safeNext ?? fallback)}`;
  const { SignInView } = template;
  return (
    <SignInView
      settings={settings}
      googleHref={href('customer', '/account')}
      demoAccounts={[
        { label: 'Rahim Uddin · customer', description: 'Has past orders and two saved addresses', href: href('customer', '/account') },
        { label: 'Staff Demo · staff', description: 'Orders, products and inventory in the admin panel', href: href('staff', '/admin') },
        { label: 'Admin Demo · admin', description: 'Everything, including payments and settings', href: href('admin', '/admin') },
      ]}
    />
  );
}
