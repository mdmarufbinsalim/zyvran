import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ProductSummary } from '@zyvran/contracts';
import { cn } from '@zyvran/ui/lib/utils';
import { discountPercent, Price } from './price';
import { ProductImage } from './product-art';

export function ProductCard({ product, index, className }: { product: ProductSummary; index?: number; className?: string }) {
  const off = discountPercent(product.price, product.compareAtPrice);
  const varies = product.priceRange.min.amount !== product.priceRange.max.amount;
  return (
    <Link href={`/products/${product.slug}`} className={cn('group block', className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2px]">
        <ProductImage
          image={product.image}
          label={product.primaryCategory.name}
          className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.1,1)] group-hover:scale-[1.04]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {off && <span className="eyebrow rounded-full bg-sale px-2 py-1 text-[0.6rem] text-paper">−{off}%</span>}
          {!product.inStock && <span className="eyebrow rounded-full bg-ink/80 px-2 py-1 text-[0.6rem] text-paper">Sold out</span>}
        </div>
        <span className="absolute right-3 top-3 flex size-8 translate-y-1 items-center justify-center rounded-full bg-paper/90 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-4" strokeWidth={1.5} />
        </span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-muted-foreground">
            {index !== undefined && <span className="mr-2 text-foreground/40">{String(index + 1).padStart(2, '0')}</span>}
            {product.primaryCategory.name}
          </p>
          <h3 className="mt-1 font-display text-[1.05rem] leading-snug text-balance group-hover:underline decoration-1 underline-offset-4">{product.title}</h3>
        </div>
        <Price price={product.price} compareAt={product.compareAtPrice} from={varies} className="shrink-0 pt-4 text-sm" />
      </div>
    </Link>
  );
}

export function ProductGrid({ products, numbered }: { products: ProductSummary[]; numbered?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={numbered ? i : undefined} className="animate-rise" />
      ))}
    </div>
  );
}
