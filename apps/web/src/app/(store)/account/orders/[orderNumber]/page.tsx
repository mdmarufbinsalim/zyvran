import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RequireUser } from '@/containers/account-container';
import { AccountOrderContainer } from '@/containers/order-container';

export const metadata: Metadata = { title: 'Order' };

export default async function AccountOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return (
    <Suspense>
      <RequireUser next={`/account/orders/${orderNumber}`}>{() => <AccountOrderContainer orderNumber={orderNumber} />}</RequireUser>
    </Suspense>
  );
}
