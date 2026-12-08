import type { Metadata } from 'next';
import { OrderHistoryContainer } from '@/containers/account-container';

export const metadata: Metadata = { title: 'Orders' };

export default function OrdersPage() {
  return <OrderHistoryContainer />;
}
