'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Check, Clock, Loader2 } from 'lucide-react';
import { formatDateTime, formatMoney, type OrderStatus } from '@zyvran/contracts';
import type { OrderViewProps } from '@zyvran/template-contract';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@zyvran/ui/components/dialog';
import { cn } from '@zyvran/ui/lib/utils';
import { inputClass } from '../components/field';
import { ProductImage } from '../components/product-art';
import { OrderStatusBadge, PaymentStatusText } from '../components/status-badge';

const STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'processing', label: 'Packing' },
  { status: 'shipped', label: 'On the way' },
  { status: 'delivered', label: 'Delivered' },
];

function Countdown({ until }: { until: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, new Date(until).getTime() - now);
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  return <span className="tabular font-mono">{left ? `${m}:${String(s).padStart(2, '0')}` : 'expired'}</span>;
}

export function OrderView({ order, justPlaced, onCancel, onRetryPayment }: OrderViewProps) {
  const [busy, setBusy] = useState<'cancel' | 'pay' | null>(null);
  const [error, setError] = useState<string>();
  const [reason, setReason] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const stepIndex = STEPS.findIndex((s) => s.status === order.status);
  const closed = order.status === 'cancelled' || order.status === 'returned';

  const run = async (kind: 'cancel' | 'pay', fn?: () => Promise<{ error?: string }>) => {
    if (!fn) return;
    setBusy(kind);
    setError(undefined);
    const r = await fn();
    setBusy(null);
    if (r.error) setError(r.error);
    else setDialogOpen(false);
  };

  return (
    <div className="mx-auto max-w-[1100px] px-5 pt-10 md:px-10 md:pt-14">
      {justPlaced && order.status !== 'pending_payment' && (
        <div className="mb-10 animate-rise">
          <span className="flex size-12 items-center justify-center rounded-full bg-forest text-paper">
            <Check className="size-6" />
          </span>
          <h1 className="caps-wide mt-6 text-[clamp(2.6rem,7vw,5.5rem)]">
            Thank you, <em className="text-forest">{order.shippingAddress.fullName.split(' ')[0]}.</em>
          </h1>
          <p className="mt-4 max-w-lg text-lg text-foreground/70">
            Your order is confirmed. We&apos;ll send updates to {[order.contact.email, order.contact.phone].filter(Boolean).join(' and ')}.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-foreground/15 pb-6">
        <div>
          <p className="eyebrow text-muted-foreground">Order · placed {formatDateTime(order.placedAt)}</p>
          <p className={cn('tabular mt-2 font-mono', justPlaced ? 'text-2xl' : 'display font-display text-5xl')}>{order.orderNumber}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {order.status === 'pending_payment' && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-gold/45 bg-gold/10 p-5">
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 size-5 text-[#7a5a14]" strokeWidth={1.5} />
            <div>
              <p className="font-medium">
                {order.paymentStatus === 'failed' ? 'Your payment did not go through.' : 'Waiting for your payment.'}
              </p>
              <p className="text-sm text-foreground/70">
                Pay {formatMoney(order.totals.total)} with {order.paymentMethod.displayName} within{' '}
                {order.paymentExpiresAt ? <Countdown until={order.paymentExpiresAt} /> : 'the time limit'}, or the order is cancelled.
              </p>
            </div>
          </div>
          {order.canRetryPayment && onRetryPayment && (
            <button type="button" onClick={() => run('pay', onRetryPayment)} disabled={busy === 'pay'} className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-6 text-sm font-medium text-paper">
              {busy === 'pay' && <Loader2 className="size-4 animate-spin" />} Pay now
            </button>
          )}
        </div>
      )}

      {closed && (
        <div className="mt-8 rounded-[2px] bg-accent/70 p-5 text-sm">
          <p className="font-medium">{order.status === 'cancelled' ? 'This order was cancelled.' : 'This order was returned.'}</p>
          {order.cancelReason && <p className="mt-1 text-foreground/70">{order.cancelReason}</p>}
          {order.paymentStatus === 'refund_pending' && <p className="mt-1 text-foreground/70">Your refund is being processed.</p>}
        </div>
      )}

      {/* Progress */}
      {!closed && order.status !== 'pending_payment' && (
        <ol className="mt-10 grid grid-cols-4">
          {STEPS.map((s, i) => {
            const done = i <= stepIndex;
            return (
              <li key={s.status} className="relative">
                <div className={cn('h-[3px] transition-colors', done ? 'bg-forest' : 'bg-border', i === 0 && 'rounded-l-full', i === STEPS.length - 1 && 'rounded-r-full')} />
                <p className={cn('eyebrow mt-3 text-[0.62rem]', done ? 'text-forest' : 'text-muted-foreground')}>
                  {String(i + 1).padStart(2, '0')} {s.label}
                </p>
              </li>
            );
          })}
        </ol>
      )}
      {order.shipment && (
        <p className="mt-6 text-sm text-foreground/75">
          Shipped with <span className="font-medium">{order.shipment.courier}</span>
          {order.shipment.trackingNumber && (
            <>
              {' '}· tracking <span className="tabular font-mono">{order.shipment.trackingNumber}</span>
            </>
          )}
          {order.shipment.trackingUrl && (
            <a href={order.shipment.trackingUrl} target="_blank" rel="noreferrer" className="link-underline ml-2 text-forest">Track parcel</a>
          )}
        </p>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="display text-3xl">Items</h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-4">
                <Link href={`/products/${i.productSlug}`} className="w-16 shrink-0 overflow-hidden rounded-[2px]">
                  <ProductImage image={i.image} className="aspect-[4/5] w-full" size="sm" />
                </Link>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg">{i.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {i.variantTitle && `${i.variantTitle} · `}
                    {i.quantity} × {formatMoney(i.unitPrice)}
                  </p>
                </div>
                <p className="tabular font-mono text-sm">{formatMoney(i.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="tabular font-mono">{formatMoney(order.totals.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Delivery · {order.delivery.name}</dt><dd className="tabular font-mono">{formatMoney(order.totals.deliveryFee)}</dd></div>
            <div className="flex justify-between border-t border-border pt-3 text-base"><dt className="font-medium">Total</dt><dd className="tabular font-mono">{formatMoney(order.totals.total)}</dd></div>
          </dl>
        </div>

        <div className="space-y-8 lg:col-span-5">
          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <p className="eyebrow text-muted-foreground">Deliver to</p>
              <p className="mt-2 font-medium">{order.shippingAddress.fullName}</p>
              <p className="text-foreground/70">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2 && `, ${order.shippingAddress.line2}`}
                <br />
                {order.shippingAddress.area}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
              </p>
              <p className="tabular mt-1 font-mono text-xs text-foreground/70">{order.shippingAddress.phone}</p>
            </div>
            <div>
              <p className="eyebrow text-muted-foreground">Payment</p>
              <p className="mt-2 font-medium">{order.paymentMethod.displayName}</p>
              <PaymentStatusText status={order.paymentStatus} />
            </div>
          </div>

          <div>
            <p className="eyebrow text-muted-foreground">History</p>
            <ol className="mt-4 space-y-4 border-l border-border pl-5">
              {[...order.timeline].reverse().map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute -left-[1.45rem] top-1.5 size-2 rounded-full border-2 border-background bg-forest" />
                  <p className="text-sm">{e.message}</p>
                  <p className="tabular font-mono text-[0.7rem] text-muted-foreground">{formatDateTime(e.createdAt)}</p>
                </li>
              ))}
            </ol>
          </div>

          {error && <p className="rounded-[var(--radius)] bg-destructive/8 px-4 py-3 text-sm text-destructive">{error}</p>}

          {order.canCancel && onCancel && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger className="text-sm text-muted-foreground underline decoration-1 underline-offset-4 hover:text-destructive">Cancel this order</DialogTrigger>
              <DialogContent className="bg-background">
                <DialogHeader>
                  <DialogTitle className="display text-3xl">Cancel order?</DialogTitle>
                  <DialogDescription>
                    {order.paymentStatus === 'paid' ? 'Your payment will be refunded.' : 'Nothing has been charged.'} This cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className={cn(inputClass, 'h-auto py-3')} placeholder="Reason (optional)" />
                <DialogFooter>
                  <button type="button" onClick={() => setDialogOpen(false)} className="h-11 rounded-full px-5 text-sm">Keep order</button>
                  <button type="button" onClick={() => run('cancel', () => onCancel(reason || undefined))} disabled={busy === 'cancel'} className="inline-flex h-11 items-center gap-2 rounded-full bg-destructive px-5 text-sm text-paper">
                    {busy === 'cancel' && <Loader2 className="size-4 animate-spin" />} Cancel order
                  </button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>
    </div>
  );
}
