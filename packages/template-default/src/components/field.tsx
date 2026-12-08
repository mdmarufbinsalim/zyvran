import type { ReactNode } from 'react';
import { cn } from '@zyvran/ui/lib/utils';

/** Label + control + error/hint, with consistent spacing. */
export function Field({ label, htmlFor, error, hint, children, className }: { label: string; htmlFor: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={htmlFor} className="text-[0.8rem] font-medium text-foreground/80">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export const inputClass =
  'h-11 w-full rounded-[var(--radius)] border border-input bg-card px-3.5 text-[0.95rem] placeholder:text-muted-foreground/70 outline-none transition-shadow focus:border-forest focus:ring-[3px] focus:ring-forest/15 aria-invalid:border-destructive';

export function SectionHeading({ index, title, action }: { index?: string; title: string; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-foreground/15 pb-4">
      <h2 className="display text-3xl md:text-4xl">
        {index && <span className="eyebrow mr-3 align-middle text-muted-foreground">{index} —</span>}
        {title}
      </h2>
      {action}
    </div>
  );
}
