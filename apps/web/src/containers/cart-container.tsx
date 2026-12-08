'use client';

import { useState } from 'react';
import { useGetCartQuery, useRemoveCartItemMutation, useUpdateCartItemMutation } from '@zyvran/api-client';
import { toResult } from '@/lib/actions';
import { template } from '@/template';

export function CartContainer() {
  const { data: cart, isLoading } = useGetCartQuery();
  const [update] = useUpdateCartItemMutation();
  const [remove] = useRemoveCartItemMutation();
  const [pending, setPending] = useState<string>();
  const track = async (itemId: string, run: () => Promise<unknown>) => {
    setPending(itemId);
    const r = await toResult(run);
    setPending(undefined);
    return r;
  };
  const { CartView } = template;
  return (
    <CartView
      cart={cart}
      loading={isLoading}
      pendingItemId={pending}
      onUpdateQuantity={(itemId, quantity) => track(itemId, () => update({ itemId, quantity }).unwrap())}
      onRemove={(itemId) => track(itemId, () => remove(itemId).unwrap())}
    />
  );
}
