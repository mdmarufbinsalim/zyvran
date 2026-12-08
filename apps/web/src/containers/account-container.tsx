'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import {
  useDeleteAddressMutation,
  useGetAccountOrdersQuery,
  useGetAddressesQuery,
  useGetSessionQuery,
  useSaveAddressMutation,
  useUpdateProfileMutation,
} from '@zyvran/api-client';
import type { SessionUser } from '@zyvran/contracts';
import { toResult } from '@/lib/actions';
import { template } from '@/template';

/** Renders children only for a signed-in user; otherwise sends them to sign in. */
export function RequireUser({ next, children }: { next: string; children: (user: SessionUser) => ReactNode }) {
  const router = useRouter();
  const { data, isLoading } = useGetSessionQuery();
  useEffect(() => {
    if (!isLoading && !data?.user) router.replace(`/sign-in?next=${encodeURIComponent(next)}`);
  }, [isLoading, data, router, next]);
  const { LoadingView } = template;
  if (!data?.user) return <LoadingView />;
  return <>{children(data.user)}</>;
}

function Account({ user }: { user: SessionUser }) {
  const { data: orders } = useGetAccountOrdersQuery({ limit: 5 });
  const { data: addresses = [] } = useGetAddressesQuery();
  const [updateProfile] = useUpdateProfileMutation();
  const [saveAddress] = useSaveAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();
  const { AccountView } = template;
  return (
    <AccountView
      user={user}
      recentOrders={orders?.items ?? []}
      addresses={addresses}
      onUpdateProfile={(input) => toResult(() => updateProfile(input).unwrap())}
      onSaveAddress={(body, id) => toResult(() => saveAddress({ id, body }).unwrap())}
      onDeleteAddress={(id) => toResult(() => deleteAddress(id).unwrap())}
    />
  );
}

export function AccountContainer() {
  return <RequireUser next="/account">{(user) => <Account user={user} />}</RequireUser>;
}

function History() {
  const { data, isLoading } = useGetAccountOrdersQuery({ limit: 50 });
  const { OrderHistoryView } = template;
  return <OrderHistoryView orders={data} loading={isLoading} />;
}

export function OrderHistoryContainer() {
  return <RequireUser next="/account/orders">{() => <History />}</RequireUser>;
}
