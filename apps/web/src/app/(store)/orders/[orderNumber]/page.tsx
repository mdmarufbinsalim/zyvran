import type { Metadata } from 'next';
import { Suspense } from 'react';
import { GuestOrderContainer } from '@/containers/order-container';

export const metadata: Metadata = { title: 'Your order', robots: { index: false } };

export default async function GuestOrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  return (
    <Suspense>
      <GuestOrderContainer orderNumber={orderNumber} />
    </Suspense>
  );
}
