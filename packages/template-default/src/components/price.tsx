import { formatMoney, type Money } from '@zyvran/contracts';
import { cn } from '@zyvran/ui/lib/utils';

export function discountPercent(price: Money, compareAt?: Money): number | null {
  if (!compareAt || compareAt.amount <= price.amount) return null;
  return Math.round((1 - price.amount / compareAt.amount) * 100);
}

export function Price({ price, compareAt, from, className }: { price: Money; compareAt?: Money; from?: boolean; className?: string }) {
  const off = discountPercent(price, compareAt);
  return (
    <span className={cn('tabular inline-flex items-baseline gap-2 font-mono', className)}>
      {from && <span className="text-[0.7em] text-muted-foreground">from</span>}
      <span className={cn(off && 'text-sale')}>{formatMoney(price)}</span>
      {off && <s className="text-[0.82em] text-muted-foreground decoration-1">{formatMoney(compareAt)}</s>}
    </span>
  );
}
