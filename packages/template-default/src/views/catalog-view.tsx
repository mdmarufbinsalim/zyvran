import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type { CatalogViewProps } from '@zyvran/template-contract';
import { ProductGrid } from '../components/product-card';
import { CatalogToolbar, PriceFilter } from '../components/catalog-filters';

export function CatalogView({ category, query, results, basePath }: CatalogViewProps) {
  const title = category?.name ?? (query.q ? `“${query.q}”` : query.featured ? 'Featured' : 'Everything');
  const href = (page: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...query, page })) {
      if (v !== undefined && v !== '' && !(k === 'page' && v === 1) && !(k === 'sort' && v === 'newest') && k !== 'limit' && k !== 'category') sp.set(k, String(v));
    }
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      {/* Heading */}
      <div className="border-b border-foreground/15 pb-10 pt-10 md:pt-14">
        <nav className="eyebrow flex flex-wrap items-center gap-1.5 text-muted-foreground" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-foreground">Home</Link>
          {category?.breadcrumb.map((b) => (
            <span key={b.id} className="flex items-center gap-1.5">
              <ChevronRight className="size-3" />
              <Link href={`/category/${b.slug}`} className="hover:text-foreground">{b.name}</Link>
            </span>
          ))}
          {category && (
            <span className="flex items-center gap-1.5">
              <ChevronRight className="size-3" />
              <span className="text-foreground">{category.name}</span>
            </span>
          )}
        </nav>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="caps-wide text-[clamp(2.6rem,7vw,6rem)]">{title}</h1>
            {category?.description && <p className="mt-4 max-w-xl text-foreground/65">{category.description}</p>}
          </div>
          <p className="eyebrow tabular text-muted-foreground">
            {results.total} {results.total === 1 ? 'product' : 'products'}
          </p>
        </div>
        {category && category.children.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {category.children.map((c) => (
              <Link key={c.id} href={`/category/${c.slug}`} className="group inline-flex items-center gap-2 rounded-full border border-foreground/15 py-2 pl-4 pr-2 text-sm hover:border-forest hover:bg-forest hover:text-paper">
                {c.name}
                <span className="tabular rounded-full bg-accent px-2 py-0.5 font-mono text-[0.7rem] text-muted-foreground group-hover:bg-paper/15 group-hover:text-paper">{c.productCount}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-10 pt-8 lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <PriceFilter query={query} priceRange={results.priceRange} />
          </div>
        </aside>
        <div>
          <CatalogToolbar query={query} priceRange={results.priceRange} />
          {results.items.length === 0 ? (
            <div className="flex flex-col items-center py-28 text-center">
              <p className="display text-4xl">Nothing here yet.</p>
              <p className="mt-3 max-w-sm text-muted-foreground">Try fewer filters, or search for something else.</p>
              <Link href={basePath} className="mt-6 rounded-full bg-forest px-6 py-3 text-sm text-paper">Clear filters</Link>
            </div>
          ) : (
            <div className="mt-8">
              <ProductGrid products={results.items} />
            </div>
          )}
          {results.totalPages > 1 && (
            <nav className="mt-16 flex items-center justify-center gap-1" aria-label="Pages">
              {Array.from({ length: results.totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={href(p)}
                  aria-current={p === results.page ? 'page' : undefined}
                  className={`tabular flex size-10 items-center justify-center rounded-full font-mono text-sm ${p === results.page ? 'bg-foreground text-background' : 'hover:bg-accent'}`}
                >
                  {p}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
