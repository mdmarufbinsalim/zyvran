import Link from 'next/link';
import type { MessageViewProps } from '@zyvran/template-contract';

export function MessageView({ title, message, action }: MessageViewProps) {
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col items-center px-5 py-32 text-center md:px-10">
      <h1 className="display text-5xl md:text-6xl">{title}</h1>
      {message && <p className="mt-4 max-w-md text-muted-foreground">{message}</p>}
      {action && (
        <Link href={action.href} className="mt-8 inline-flex h-12 items-center rounded-full bg-forest px-7 text-sm font-medium text-paper">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function LoadingView() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 py-16 md:px-10" aria-busy="true" aria-label="Loading">
      <div className="h-16 w-1/3 animate-pulse rounded bg-accent" />
      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-[2px] bg-accent" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </div>
    </div>
  );
}
