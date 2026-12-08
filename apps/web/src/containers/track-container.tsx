'use client';

import { useRouter } from 'next/navigation';
import { errorMessage, useRequestTrackingCodeMutation, useVerifyTrackingCodeMutation } from '@zyvran/api-client';
import { template } from '@/template';

export function TrackContainer() {
  const router = useRouter();
  const [requestCode] = useRequestTrackingCodeMutation();
  const [verify] = useVerifyTrackingCodeMutation();
  const { TrackView } = template;
  return (
    <TrackView
      onRequestCode={async (orderNumber, contact) => {
        try {
          const r = await requestCode({ orderNumber, contact }).unwrap();
          return { sentTo: r.sentTo, mockCode: r.mockCode };
        } catch (e) {
          return { error: errorMessage(e) };
        }
      }}
      onVerify={async (orderNumber, code) => {
        try {
          const r = await verify({ orderNumber, code }).unwrap();
          router.push(`/orders/${r.order.orderNumber}?token=${encodeURIComponent(r.token)}`);
          return {};
        } catch (e) {
          return { error: errorMessage(e) };
        }
      }}
    />
  );
}
