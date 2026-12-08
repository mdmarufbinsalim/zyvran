import type { Metadata } from 'next';
import { MockGatewayContainer } from '@/containers/mock-gateway-container';

export const metadata: Metadata = { title: 'Test payment', robots: { index: false } };

export default async function MockGatewayPage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  return <MockGatewayContainer paymentId={paymentId} />;
}
