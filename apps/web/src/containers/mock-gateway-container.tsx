'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CircleAlert, CreditCard, Loader2, Lock } from 'lucide-react';
import { errorMessage, useCompleteMockPaymentMutation, useGetMockGatewaySessionQuery } from '@zyvran/api-client';
import { formatMoney } from '@zyvran/contracts';

/**
 * MOCK payment gateway. Stands in for the hosted pages of SSLCommerz / Stripe
 * on staging: the buttons report success or failure back to the API the way
 * the real gateway's callback will. Deliberately generic, not branded.
 */
export function MockGatewayContainer({ paymentId }: { paymentId: string }) {
  const router = useRouter();
  const { data: session, isLoading, error } = useGetMockGatewaySessionQuery(paymentId);
  const [complete] = useCompleteMockPaymentMutation();
  const [busy, setBusy] = useState<string | null>(null);
  const [failure, setFailure] = useState<string>();

  const finish = async (outcome: 'success' | 'failure' | 'cancel') => {
    setBusy(outcome);
    setFailure(undefined);
    try {
      const r = await complete({ paymentId, outcome }).unwrap();
      router.push(`${r.redirectUrl}${r.redirectUrl.includes('?') ? '&' : '?'}placed=1`);
    } catch (e) {
      setFailure(errorMessage(e));
      setBusy(null);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#eef0f3] px-4 py-10 font-sans">
      <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,0.35)]">
        <div className="flex items-center justify-between bg-[#1e293b] px-6 py-4 text-white">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <Lock className="size-4" /> Test payment gateway
          </span>
          <span className="rounded bg-amber-400 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-amber-950">Mock</span>
        </div>
        {isLoading ? (
          <div className="flex justify-center p-16"><Loader2 className="size-6 animate-spin text-slate-400" /></div>
        ) : error || !session ? (
          <div className="p-8 text-center text-sm text-slate-600">This payment link is not valid.</div>
        ) : (
          <div className="p-6">
            <p className="text-xs text-slate-500">Simulating {session.providerName} · {session.mode} mode</p>
            <div className="mt-4 rounded-lg border border-slate-200 p-4">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Order</span>
                <span className="font-mono">{session.orderNumber}</span>
              </div>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-sm text-slate-600">Amount</span>
                <span className="font-mono text-2xl font-semibold text-slate-900">{formatMoney(session.amount, { decimals: true })}</span>
              </div>
            </div>
            {session.status !== 'initiated' ? (
              <p className="mt-6 rounded-lg bg-slate-100 p-4 text-sm text-slate-700">This payment is already {session.status}.</p>
            ) : (
              <div className="mt-6 space-y-3">
                <button type="button" onClick={() => finish('success')} disabled={!!busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
                  {busy === 'success' ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />} Pay {formatMoney(session.amount)}
                </button>
                <button type="button" onClick={() => finish('failure')} disabled={!!busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  {busy === 'failure' && <Loader2 className="size-4 animate-spin" />} Simulate a failed payment
                </button>
                <button type="button" onClick={() => finish('cancel')} disabled={!!busy} className="h-10 w-full text-sm text-slate-500 hover:text-slate-800">
                  Cancel and return to the store
                </button>
              </div>
            )}
            {failure && (
              <p className="mt-4 flex items-start gap-2 text-sm text-red-600">
                <CircleAlert className="mt-0.5 size-4 shrink-0" /> {failure}
              </p>
            )}
            <p className="mt-6 border-t border-slate-100 pt-4 text-center text-[0.7rem] leading-relaxed text-slate-400">
              Staging only. No money moves. The real gateway replaces this page once payment integration is built.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
