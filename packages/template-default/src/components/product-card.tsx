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
          className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.2,0.7,0.1,1)] group-hover:scale-[1.03]"
        />
        {/* Second photo fades in on hover. */}
        {product.secondaryImage && (
          <ProductImage
            image={product.secondaryImage}
            className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {off && <span className="eyebrow rounded-full bg-sale px-2 py-1 text-[0.6rem] text-paper">−{off}%</span>}
          {!product.inStock && <span className="eyebrow rounded-full bg-ink/80 px-2 py-1 text-[0.6rem] text-paper">Sold out</span>}
        </div>
        <span className="absolute bottom-3 right-3 flex h-9 translate-y-2 items-center gap-1.5 rounded-full bg-paper px-3.5 text-xs font-medium opacity-0 shadow-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          {product.hasVariants ? 'Choose size' : 'View'} <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
        </span>
      </div>
      <div className="mt-3.5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-muted-foreground">
            {index !== undefined && <span className="mr-2 text-foreground/40">{String(index + 1).padStart(2, '0')}</span>}
            {product.primaryCategory.name}
          </p>
          <h3 className="mt-1 text-[0.95rem] font-medium leading-snug text-balance">{product.title}</h3>
        </div>
        <Price price={product.price} compareAt={product.compareAtPrice} from={varies} className="shrink-0 pt-[1.15rem] text-sm" />
      </div>
    </Link>
  );
}

export function ProductGrid({ products, numbered, columns = 4 }: { products: ProductSummary[]; numbered?: boolean; columns?: 3 | 4 }) {
  return (
    <div className={cn('grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:gap-x-6', columns === 4 && 'lg:grid-cols-4')}>
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={numbered ? i : undefined} className="animate-rise" />
      ))}
    </div>
  );
}
