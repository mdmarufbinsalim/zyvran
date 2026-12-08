'use client';

import { useState } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import type { TrackViewProps } from '@zyvran/template-contract';
import { Field, inputClass } from '../components/field';

export function TrackView({ onRequestCode, onVerify }: TrackViewProps) {
  const [orderNumber, setOrderNumber] = useState('');
  const [contact, setContact] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<{ sentTo: string; mockCode?: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const request = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    const r = await onRequestCode(orderNumber.trim(), contact.trim());
    setBusy(false);
    if (r.error) setError(r.error);
    else setSent({ sentTo: r.sentTo ?? contact, mockCode: r.mockCode });
  };
  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(undefined);
    const r = await onVerify(orderNumber.trim(), code.trim());
    setBusy(false);
    if (r.error) setError(r.error);
  };

  return (
    <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pt-12 md:px-10 md:pt-20 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <p className="eyebrow text-muted-foreground">Guest orders</p>
        <h1 className="caps-wide mt-4 text-[clamp(2.6rem,7vw,5.5rem)]">
          Where&apos;s my <em className="text-forest">order?</em>
        </h1>
        <p className="mt-6 max-w-md text-lg text-foreground/70">
          Enter your order number and the phone or email you used at checkout. We&apos;ll send you a one-time code.
        </p>
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        <div className="rounded-[2px] bg-card p-6 ring-1 ring-border md:p-8">
          {!sent ? (
            <form onSubmit={request} className="space-y-5">
              <Field label="Order number" htmlFor="orderNumber">
                <input id="orderNumber" className={`${inputClass} tabular font-mono uppercase`} placeholder="ZY-100036" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} required />
              </Field>
              <Field label="Phone or email" htmlFor="contact">
                <input id="contact" className={inputClass} placeholder="01XXXXXXXXX or you@example.com" value={contact} onChange={(e) => setContact(e.target.value)} required />
              </Field>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest text-sm font-medium text-paper">
                {busy ? <Loader2 className="size-4 animate-spin" /> : <>Send code <ArrowRight className="size-4" /></>}
              </button>
            </form>
          ) : (
            <form onSubmit={verify} className="space-y-5">
              <p className="text-sm text-foreground/75">
                We sent a 6-digit code to <span className="font-medium">{sent.sentTo}</span>.
              </p>
              {sent.mockCode && (
                <p className="rounded-[var(--radius)] border border-dashed border-gold/60 bg-gold/10 px-4 py-3 text-xs">
                  <span className="eyebrow mr-2 text-[0.6rem]">Staging</span> No real SMS is sent. Your code is <span className="tabular font-mono font-semibold">{sent.mockCode}</span>
                </p>
              )}
              <Field label="Code" htmlFor="code">
                <input id="code" className={`${inputClass} tabular text-center font-mono text-2xl tracking-[0.5em]`} inputMode="numeric" maxLength={6} autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} required />
              </Field>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <button type="submit" disabled={busy || code.length !== 6} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-forest text-sm font-medium text-paper disabled:opacity-60">
                {busy ? <Loader2 className="size-4 animate-spin" /> : 'View order'}
              </button>
              <button type="button" onClick={() => { setSent(null); setCode(''); }} className="w-full text-sm text-muted-foreground">Use a different number</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
