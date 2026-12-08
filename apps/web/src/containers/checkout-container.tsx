'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  errorMessage,
  fieldErrors,
  useGetAddressesQuery,
  useGetCartQuery,
  useGetCheckoutOptionsQuery,
  useGetCheckoutQuoteQuery,
  useGetSessionQuery,
  usePlaceOrderMutation,
} from '@zyvran/api-client';
import { template } from '@/template';

export function CheckoutContainer() {
  const router = useRouter();
  const { data: session, isLoading: sessionLoading } = useGetSessionQuery();
  const user = session?.user ?? null;
  const { data: cart, isLoading: cartLoading } = useGetCartQuery();
  const { data: options } = useGetCheckoutOptionsQuery();
  const { data: addresses = [] } = useGetAddressesQuery(undefined, { skip: !user });
  const [deliveryOptionId, setDeliveryOptionId] = useState<string>();
  const delivery = deliveryOptionId ?? options?.deliveryOptions[0]?.id;
  const { data: quote } = useGetCheckoutQuoteQuery(delivery!, { skip: !delivery || !cart?.itemCount });
  const [placeOrder, { isLoading: submitting }] = usePlaceOrderMutation();
  // One key per checkout visit, so a double submit cannot create two orders.
  const idempotencyKey = useRef(typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()));
  const placed = useRef(false);

  useEffect(() => {
    if (!cartLoading && cart && cart.items.length === 0 && !placed.current) router.replace('/cart');
  }, [cart, cartLoading, router]);

  const { CheckoutView, LoadingView } = template;
  if (sessionLoading || cartLoading || !options || !cart || !delivery || cart.items.length === 0) return <LoadingView />;

  return (
    <CheckoutView
      cart={cart}
      options={options}
      user={user}
      savedAddresses={addresses}
      quote={quote}
      deliveryOptionId={delivery}
      onDeliveryChange={setDeliveryOptionId}
      submitting={submitting}
      onSubmit={async (body) => {
        try {
          placed.current = true;
          const result = await placeOrder({ body, idempotencyKey: idempotencyKey.current }).unwrap();
          if (result.payment.type === 'redirect') {
            router.push(result.payment.url);
          } else if (result.trackingToken) {
            router.push(`/orders/${result.order.orderNumber}?token=${encodeURIComponent(result.trackingToken)}&placed=1`);
          } else {
            router.push(`/account/orders/${result.order.orderNumber}?placed=1`);
          }
          return {};
        } catch (e) {
          placed.current = false;
          const fe = fieldErrors(e);
          return { error: errorMessage(e), fieldErrors: Object.keys(fe).length ? fe : undefined };
        }
      }}
    />
  );
}
