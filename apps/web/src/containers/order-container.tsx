'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  errorMessage,
  useCancelAccountOrderMutation,
  useCancelTrackedOrderMutation,
  useGetAccountOrderQuery,
  useGetTrackedOrderQuery,
  useRetryPaymentMutation,
} from '@zyvran/api-client';
import type { OrderDetail } from '@zyvran/contracts';
import { toResult } from '@/lib/actions';
import { template } from '@/template';

function useRetry(orderNumber: string, token?: string) {
  const router = useRouter();
  const [retry] = useRetryPaymentMutation();
  return async () => {
    try {
      const { payment } = await retry({ orderNumber, token }).unwrap();
      if (payment.type === 'redirect') router.push(payment.url);
      return {};
    } catch (e) {
      return { error: errorMessage(e) };
    }
  };
}

function View({ order, error, loading, onCancel, onRetry }: { order?: OrderDetail; error: unknown; loading: boolean; onCancel: (reason?: string) => Promise<{ error?: string }>; onRetry: () => Promise<{ error?: string }> }) {
  const justPlaced = useSearchParams().get('placed') === '1';
  const { OrderView, LoadingView, MessageView } = template;
  if (loading) return <LoadingView />;
  if (!order || error) return <MessageView title="Order not found" message="Check the link, or look the order up with your phone or email." action={{ label: 'Track an order', href: '/track' }} />;
  return <OrderView order={order} justPlaced={justPlaced} onCancel={onCancel} onRetryPayment={onRetry} />;
}

/** A guest's order, opened with its tracking token. */
export function GuestOrderContainer({ orderNumber }: { orderNumber: string }) {
  const token = useSearchParams().get('token') ?? '';
  const { data, error, isLoading } = useGetTrackedOrderQuery({ orderNumber, token }, { skip: !token });
  const [cancel] = useCancelTrackedOrderMutation();
  const retry = useRetry(orderNumber, token);
  return <View order={data} error={error ?? (!token ? 'no token' : undefined)} loading={isLoading} onCancel={(reason) => toResult(() => cancel({ orderNumber, token, reason }).unwrap())} onRetry={retry} />;
}

/** A signed-in customer's order. */
export function AccountOrderContainer({ orderNumber }: { orderNumber: string }) {
  const { data, error, isLoading } = useGetAccountOrderQuery(orderNumber);
  const [cancel] = useCancelAccountOrderMutation();
  const retry = useRetry(orderNumber);
  return <View order={data} error={error} loading={isLoading} onCancel={(reason) => toResult(() => cancel({ orderNumber, reason }).unwrap())} onRetry={retry} />;
}
