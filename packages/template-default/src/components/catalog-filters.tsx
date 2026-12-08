'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { Money, ProductListQuery } from '@zyvran/contracts';
import { formatMoney } from '@zyvran/contracts';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@zyvran/ui/components/sheet';
import { Switch } from '@zyvran/ui/components/switch';
import { cn } from '@zyvran/ui/lib/utils';
import { inputClass } from './field';

const SORTS: { value: ProductListQuery['sort']; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price, low to high' },
  { value: 'price_desc', label: 'Price, high to low' },
  { value: 'name_asc', label: 'Name, A–Z' },
];

function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const update = (patch: Record<string, string | undefined>) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined || v === '') sp.delete(k);
      else sp.set(k, v);
    }
    sp.delete('page');
    start(() => router.push(sp.size ? `${pathname}?${sp}` : pathname, { scroll: false }));
  };
  return { update, pending };
}

export function CatalogToolbar({ query, priceRange }: { query: ProductListQuery; priceRange: { min: Money; max: Money } | null }) {
  const { update, pending } = useQueryUpdater();
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3 transition-opacity', pending && 'opacity-50')}>
      <div className="flex items-center gap-3">
        <Sheet>
          <SheetTrigger className="inline-flex h-10 items-center gap-2 rounded-full border border-foreground/15 px-4 text-sm lg:hidden">
            <SlidersHorizontal className="size-4" /> Filter
          </SheetTrigger>
          <SheetContent side="left" className="bg-background p-6">
            <SheetTitle className="display text-3xl">Filter</SheetTitle>
            <div className="mt-6">
              <PriceFilter query={query} priceRange={priceRange} />
            </div>
          </SheetContent>
        </Sheet>
        <label className="flex cursor-pointer items-center gap-2.5 text-sm">
          <Switch checked={Boolean(query.inStock)} onCheckedChange={(on) => update({ inStock: on ? 'true' : undefined })} />
          In stock only
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">Sort</span>
        <select
          value={query.sort}
          onChange={(e) => update({ sort: e.target.value === 'newest' ? undefined : e.target.value })}
          className="h-10 rounded-full border border-foreground/15 bg-transparent pl-4 pr-8 text-sm outline-none focus:border-forest"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function PriceFilter({ query, priceRange }: { query: ProductListQuery; priceRange: { min: Money; max: Money } | null }) {
  const { update } = useQueryUpdater();
  const [min, setMin] = useState(query.minPrice ? String(query.minPrice / 100) : '');
  const [max, setMax] = useState(query.maxPrice ? String(query.maxPrice / 100) : '');
  const toMinor = (v: string) => (v.trim() && !Number.isNaN(Number(v)) ? String(Math.round(Number(v) * 100)) : undefined);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        update({ minPrice: toMinor(min), maxPrice: toMinor(max) });
      }}
    >
      <p className="eyebrow text-muted-foreground">Price (৳)</p>
      {priceRange && (
        <p className="tabular mt-2 font-mono text-xs text-muted-foreground">
          {formatMoney(priceRange.min)} – {formatMoney(priceRange.max)}
        </p>
      )}
      <div className="mt-3 flex items-center gap-2">
        <input className={cn(inputClass, 'h-10')} inputMode="numeric" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} aria-label="Minimum price" />
        <span className="text-muted-foreground">–</span>
        <input className={cn(inputClass, 'h-10')} inputMode="numeric" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} aria-label="Maximum price" />
      </div>
      <div className="mt-3 flex gap-2">
        <button type="submit" className="h-9 flex-1 rounded-full bg-foreground text-sm text-background">Apply</button>
        {(query.minPrice !== undefined || query.maxPrice !== undefined) && (
          <button
            type="button"
            className="h-9 rounded-full px-3 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => {
              setMin('');
              setMax('');
              update({ minPrice: undefined, maxPrice: undefined });
            }}
          >
            Clear
          </button>
        )}
      </div>
    </form>
  );
}
