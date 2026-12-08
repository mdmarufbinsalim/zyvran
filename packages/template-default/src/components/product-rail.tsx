'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ProductSummary } from '@zyvran/contracts';
import { cn } from '@zyvran/ui/lib/utils';
import { ProductCard } from './product-card';

/** Page gutter that lines the rail up with the 1440px content column. */
const GUTTER = 'px-[max(1.25rem,calc((100vw_-_1440px)/2_+_1.25rem))] md:px-[max(2.5rem,calc((100vw_-_1440px)/2_+_2.5rem))]';
const SNAP_PAD = 'scroll-pl-[max(1.25rem,calc((100vw_-_1440px)/2_+_1.25rem))] md:scroll-pl-[max(2.5rem,calc((100vw_-_1440px)/2_+_2.5rem))]';

/**
 * Horizontal product slider: arrow buttons, a progress bar, mouse drag and
 * touch swipe. Starts at the content edge and runs off the right of the screen.
 */
export function ProductRail({ products, label }: { products: ProductSummary[]; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState({ start: 0, size: 1 });
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress({ start: max > 0 ? el.scrollLeft / el.scrollWidth : 0, size: el.clientWidth / el.scrollWidth });
    setEdges({ atStart: el.scrollLeft <= 4, atEnd: el.scrollLeft >= max - 4 });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>('[data-card]');
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.offsetWidth + 16) * (window.innerWidth >= 1024 ? 2 : 1), behavior: 'smooth' });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        onScroll={measure}
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse' || !track.current) return;
          drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !track.current) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 5) d.moved = true;
          if (d.moved) {
            track.current.style.scrollSnapType = 'none';
            track.current.scrollLeft = d.left - dx;
          }
        }}
        onPointerUp={() => {
          if (track.current) track.current.style.scrollSnapType = '';
          // Keep the click from opening a product after a drag.
          setTimeout(() => (drag.current = null), 0);
        }}
        onPointerLeave={() => {
          if (track.current) track.current.style.scrollSnapType = '';
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        className={cn('snap-x snap-mandatory overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', SNAP_PAD, 'cursor-grab active:cursor-grabbing select-none')}
      >
        <div className={cn('flex w-max gap-4', GUTTER)}>
          {products.map((p) => (
            <div key={p.id} data-card className="w-[64vw] shrink-0 snap-start sm:w-[36vw] lg:w-[22vw] xl:w-[19rem]">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>

      <div className={cn('mt-8 flex items-center gap-6', GUTTER)}>
        <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-foreground/10" aria-hidden>
          <div
            className="absolute inset-y-0 rounded-full bg-forest transition-[left] duration-150"
            style={{ left: `${progress.start * 100}%`, width: `${Math.max(progress.size, 0.08) * 100}%` }}
          />
        </div>
        <div className="flex gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => step(dir)}
              disabled={dir === -1 ? edges.atStart : edges.atEnd}
              aria-label={dir === -1 ? 'Previous products' : 'Next products'}
              className="flex size-12 items-center justify-center rounded-full border border-foreground/20 transition-colors hover:bg-foreground hover:text-background disabled:pointer-events-none disabled:opacity-30"
            >
              {dir === -1 ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
