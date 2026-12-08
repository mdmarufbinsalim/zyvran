import type { Metadata } from 'next';
import { CartContainer } from '@/containers/cart-container';

export const metadata: Metadata = { title: 'Your bag' };

export default function CartPage() {
  return <CartContainer />;
}
