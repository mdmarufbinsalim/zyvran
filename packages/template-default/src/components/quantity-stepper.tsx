'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@zyvran/ui/lib/utils';

export function QuantityStepper({
  value,
  max,
  min = 1,
  onChange,
  disabled,
  size = 'md',
}: {
  value: number;
  max: number;
  min?: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  size?: 'sm' | 'md';
}) {
  const btn = cn('flex items-center justify-center text-foreground/70 transition-colors hover:text-foreground disabled:opacity-30', size === 'sm' ? 'size-8' : 'size-11');
  return (
    <div className={cn('inline-flex items-center rounded-full border border-input bg-card', disabled && 'opacity-60')}>
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={disabled || value <= min} onClick={() => onChange(value - 1)}>
        <Minus className="size-3.5" />
      </button>
      <span className={cn('tabular text-center font-mono', size === 'sm' ? 'w-6 text-sm' : 'w-8')} aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
