'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CircleAlert, Loader2, X } from 'lucide-react';
import { formatMoney } from '@zyvran/contracts';
import type { CartViewProps } from '@zyvran/template-contract';
import { cn } from '@zyvran/ui/lib/utils';
import { ProductImage } from '../components/product-art';
import { QuantityStepper } from '../components/quantity-stepper';
import { LoadingView } from './message-view';

export function CartView({ cart, loading, pendingItemId, onUpdateQuantity, onRemove }: CartViewProps) {
  const [error, setError] = useState<string>();
  if (loading && !cart) return <LoadingView />;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto flex max-w-[1440px] flex-col items-center px-5 py-32 text-center md:px-10">
        <p className="eyebrow text-muted-foreground">Your bag</p>
        <h1 className="display mt-4 text-6xl">
          Empty, <em className="text-forest">for now.</em>
        </h1>
        <p className="mt-4 max-w-sm text-muted-foreground">Find something you like and it will wait for you here.</p>
        <Link href="/" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-forest px-7 text-sm font-medium text-paper">
          Start shopping <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  const blocked = cart.items.some((i) => !i.available || i.quantity > i.maxQuantity);
  const act = async (fn: () => Promise<{ error?: string }>) => {
    setError(undefined);
    const r = await fn();
    if (r.error) setError(r.error);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
      <div className="flex items-end justify-between border-b border-foreground/15 pb-6">
        <h1 className="caps-wide text-[clamp(2.6rem,7vw,5.5rem)]">Your bag</h1>
        <p className="eyebrow tabular text-muted-foreground">{cart.itemCount} items</p>
      </div>

      <div className="grid gap-12 pt-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {(cart.warnings.length > 0 || error) && (
            <div className="mb-6 space-y-1 rounded-[var(--radius)] border border-gold/40 bg-gold/10 p-4 text-sm">
              {[...cart.warnings, ...(error ? [error] : [])].map((w) => (
                <p key={w} className="flex items-start gap-2">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-[#7a5a14]" /> {w}
                </p>
              ))}
            </div>
          )}
          <ul className="divide-y divide-border">
            {cart.items.map((item) => (
              <li key={item.id} className={cn('grid grid-cols-[6rem_1fr] gap-5 py-6 sm:grid-cols-[8rem_1fr]', pendingItemId === item.id && 'opacity-60')}>
                <Link href={`/products/${item.productSlug}`} className="overflow-hidden rounded-[2px]">
                  <ProductImage image={item.image} className="aspect-[4/5] w-full" size="sm" />
                </Link>
                <div className="flex flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link href={`/products/${item.productSlug}`} className="font-display text-xl hover:underline decoration-1 underline-offset-4">
                        {item.title}
                      </Link>
                      {item.variantTitle && <p className="mt-1 text-sm text-muted-foreground">{item.variantTitle}</p>}
                      <p className="tabular mt-1 font-mono text-xs text-muted-foreground">{formatMoney(item.unitPrice)} each</p>
                    </div>
                    <p className="tabular font-mono">{formatMoney(item.lineTotal)}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    {item.available ? (
                      <QuantityStepper
                        size="sm"
                        value={item.quantity}
                        max={Math.max(item.quantity, item.maxQuantity)}
                        disabled={pendingItemId === item.id}
                        onChange={(q) => act(() => onUpdateQuantity(item.id, q))}
                      />
                    ) : (
                      <span className="text-sm text-destructive">Unavailable</span>
                    )}
                    <button type="button" onClick={() => act(() => onRemove(item.id))} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                      {pendingItemId === item.id ? <Loader2 className="size-3.5 animate-spin" /> : <X className="size-3.5" />} Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-[2px] bg-card p-6 shadow-[0_1px_0_rgba(27,26,23,0.06)] ring-1 ring-border">
            <p className="display text-2xl">Summary</p>
            <dl className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular font-mono">{formatMoney(cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="text-muted-foreground">At checkout</dd>
              </div>
            </dl>
            <div className="mt-6 flex items-baseline justify-between border-t border-border pt-4">
              <span className="font-medium">Estimated total</span>
              <span className="tabular font-mono text-xl">{formatMoney(cart.subtotal)}</span>
            </div>
            {blocked ? (
              <span className="mt-6 flex h-12 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground">Fix the items above to check out</span>
            ) : (
              <Link href="/checkout" className="group mt-6 flex h-12 items-center justify-center gap-2 rounded-full bg-forest text-sm font-medium text-paper hover:bg-forest-deep">
                Checkout <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            )}
            <p className="mt-4 text-center text-xs text-muted-foreground">Cash on delivery and online payment available</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
