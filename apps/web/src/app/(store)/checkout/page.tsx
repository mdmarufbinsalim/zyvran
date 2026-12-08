import type { Metadata } from 'next';
import { CheckoutContainer } from '@/containers/checkout-container';

export const metadata: Metadata = { title: 'Checkout' };

export default function CheckoutPage() {
  return <CheckoutContainer />;
}
