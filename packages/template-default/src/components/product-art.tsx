import {
  Cable,
  Coffee,
  CookingPot,
  Cpu,
  Flower,
  Gamepad,
  Headphones,
  Image as ImageIcon,
  Laptop,
  Package,
  Phone,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sofa,
  Sparkles,
  Wheat,
  type LucideIcon,
} from 'lucide-react';
import type { ImageRef } from '@zyvran/contracts';
import { cn } from '@zyvran/ui/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  phone: Phone,
  laptop: Laptop,
  cable: Cable,
  headphones: Headphones,
  shirt: Shirt,
  sparkles: Sparkles,
  'cooking-pot': CookingPot,
  flower: Flower,
  wheat: Wheat,
  coffee: Coffee,
  cpu: Cpu,
  sofa: Sofa,
  'shopping-basket': ShoppingBasket,
  gamepad: Gamepad,
  image: ImageIcon,
  package: Package,
};

// Tone pairs: [panel, ink]. Muted, earthy, never neon.
const TONES: [string, string][] = [
  ['#dfe3d3', '#3e5a3c'],
  ['#ead2bf', '#8a4a2b'],
  ['#ece1cc', '#7a5c2a'],
  ['#d8dee2', '#3d5566'],
  ['#e9d5d0', '#86424a'],
  ['#efe4c2', '#6f5a17'],
  ['#d6e0dc', '#2f5b52'],
  ['#e4dbe8', '#5a4670'],
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Mock images have keys "mock/<icon>/<seed>"; real uploads render as photos. */
export function isMockImage(image?: ImageRef): boolean {
  return !image || image.key.startsWith('mock/');
}

/**
 * Designed placeholder artwork for mock products: a tinted panel, a fine line
 * icon for the category and a printed-label caption. Deterministic per image.
 */
export function ProductArt({ image, label, className, size = 'md' }: { image?: ImageRef; label?: string; className?: string; size?: 'sm' | 'md' | 'lg' }) {
  const [, icon = 'package', seed = 'x'] = (image?.key ?? 'mock/package/x').split('/');
  const h = hash(seed);
  const [panel, ink] = TONES[h % TONES.length];
  const Icon = ICONS[icon] ?? Package;
  const rotate = ((h >> 4) % 15) - 7;
  const shiftX = ((h >> 8) % 17) - 8;
  const shiftY = ((h >> 12) % 13) - 6;
  const ring = 52 + ((h >> 16) % 22);
  const variant = (h >> 20) % 3;

  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: panel, color: ink }} aria-hidden>
      {/* Concentric rings / arcs give each tile its own composition. */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="0.35">
          {variant === 0 && [ring, ring - 12, ring - 24].map((r) => <circle key={r} cx={50 + shiftX / 2} cy={50 + shiftY / 2} r={r / 2} />)}
          {variant === 1 && Array.from({ length: 9 }, (_, i) => <line key={i} x1={i * 12.5} y1="0" x2={i * 12.5 - 30} y2="100" />)}
          {variant === 2 && <path d={`M -10 ${70 + shiftY} Q 50 ${20 + shiftY} 110 ${70 - shiftY}`} strokeWidth="0.6" strokeOpacity="0.2" />}
        </g>
        <circle cx={78 + shiftX / 3} cy={22 + shiftY / 3} r={size === 'sm' ? 0 : 6} fill="currentColor" fillOpacity="0.07" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon
          strokeWidth={size === 'sm' ? 1.1 : 0.7}
          className="h-[46%] w-[46%] drop-shadow-[0_18px_22px_rgba(27,26,23,0.12)]"
          style={{ transform: `translate(${shiftX}%, ${shiftY}%) rotate(${rotate}deg)` }}
        />
      </div>
      {label && size !== 'sm' && (
        <div className="eyebrow absolute bottom-3 left-3 right-3 flex justify-between opacity-60" style={{ fontSize: size === 'lg' ? '0.7rem' : '0.6rem' }}>
          <span className="truncate pr-2">{label}</span>
          <span>№ {String(h % 97).padStart(2, '0')}</span>
        </div>
      )}
    </div>
  );
}

// Soft studio backdrops for cut-out product photos.
const BACKDROPS = ['#ece7dd', '#e7e3d8', '#ebe2d9', '#e3e6e0', '#ede4e0', '#e6e4de', '#e9e6df', '#e2e4e6'];

/** Same backdrop for every photo of one product ("seed/<slug>/1.webp" → "<slug>"). */
function backdropFor(image: ImageRef): string {
  const parts = image.key.split('/');
  return BACKDROPS[hash(parts.length > 2 ? parts[parts.length - 2] : image.key) % BACKDROPS.length];
}

/**
 * A product image. Photos sit on a soft studio backdrop (they are cut-outs);
 * mock keys without photos fall back to designed artwork.
 */
export function ProductImage({
  image,
  label,
  className,
  size,
  fit = 'contain',
  backdrop,
}: {
  image?: ImageRef;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  fit?: 'contain' | 'cover';
  /** Override the backdrop colour (e.g. an accent tile). */
  backdrop?: string;
}) {
  if (isMockImage(image)) return <ProductArt image={image} label={label} className={className} size={size} />;
  return (
    <div className={cn('relative overflow-hidden', className)} style={{ background: backdrop ?? backdropFor(image!) }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image!.url}
        alt={image!.alt ?? label ?? ''}
        loading="lazy"
        decoding="async"
        className={cn(
          'absolute inset-0 h-full w-full',
          fit === 'contain' ? cn('object-contain drop-shadow-[0_22px_22px_rgba(27,26,23,0.16)]', size === 'sm' ? 'p-[8%]' : 'p-[10%]') : 'object-cover',
        )}
      />
    </div>
  );
}
