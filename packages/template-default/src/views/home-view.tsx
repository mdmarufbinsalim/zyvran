import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Banknote, CreditCard, Truck } from 'lucide-react';
import { formatMoney, type ProductSummary } from '@zyvran/contracts';
import type { HomeViewProps } from '@zyvran/template-contract';
import { cn } from '@zyvran/ui/lib/utils';
import { ProductCard, ProductGrid } from '../components/product-card';
import { ProductImage } from '../components/product-art';

/** A photo tile with a pinned label and an optional rotated price sticker. */
function HeroTile({ product, className, backdrop, sticker, delay }: { product: ProductSummary; className?: string; backdrop?: string; sticker?: boolean; delay: number }) {
  return (
    <Link href={`/products/${product.slug}`} className={cn('group relative block animate-rise overflow-hidden rounded-[4px]', className)} style={{ animationDelay: `${delay}ms` }}>
      <ProductImage image={product.image} backdrop={backdrop} className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]" size="lg" />
      {sticker && (
        <span className="sticker absolute right-4 top-5 rounded-full bg-ink px-4 py-2.5 text-[0.72rem] text-lime shadow-lg">
          {formatMoney(product.price)}
        </span>
      )}
      <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-full bg-paper/95 py-2 pl-4 pr-2 text-sm backdrop-blur">
        <span className="truncate font-medium">{product.title}</span>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-forest text-paper transition-transform group-hover:rotate-45">
          <ArrowUpRight className="size-3.5" />
        </span>
      </span>
    </Link>
  );
}

function Heading({ kicker, title, italic, href, linkLabel }: { kicker: string; title: string; italic?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="eyebrow text-muted-foreground">{kicker}</p>
        <h2 className="mt-3 text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.9]">
          <span className="caps-wide">{title}</span>
          {italic && <span className="display ml-3 italic text-forest">{italic}</span>}
        </h2>
      </div>
      {href && (
        <Link href={href} className="group inline-flex items-center gap-2 rounded-full border border-foreground/20 px-5 py-2.5 text-sm hover:bg-foreground hover:text-background">
          {linkLabel} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export function HomeView({ settings, categories, featured, newest }: HomeViewProps) {
  const [lead, second, third] = featured;
  const spotlight = featured.find((p) => p.primaryCategory.slug === 'dresses') ?? featured[4] ?? lead;
  const fastest = [...settings.deliveryOptions].sort((a, b) => a.fee.amount - b.fee.amount)[0];
  const words = [...categories.map((c) => c.name), ...categories.flatMap((c) => c.children.map((x) => x.name)), 'Cash on delivery', '64 districts'];

  return (
    <>
      {/* ---------- Hero: statement type + bento of photos ---------- */}
      <section className="mx-auto max-w-[1440px] px-5 pt-6 md:px-10 md:pt-8">
        <div className="grid gap-3 lg:h-[min(82vh,860px)] lg:grid-cols-12 lg:grid-rows-6">
          <div className="grain relative flex flex-col justify-between overflow-hidden rounded-[4px] bg-forest p-7 text-paper md:p-10 lg:col-span-7 lg:row-span-6">
            <div className="flex items-center justify-between">
              <p className="eyebrow text-paper/70">The season edit · {new Date().getFullYear()}</p>
              <span className="eyebrow rounded-full bg-lime px-3 py-1.5 text-forest-deep">New in</span>
            </div>
            <h1 className="mt-16 animate-rise">
              <span className="caps-wide block text-[clamp(3.6rem,10.5vw,10rem)]">Wear</span>
              <span className="display block pl-[8%] text-[clamp(3.6rem,9vw,8.5rem)] italic text-lime">what feels</span>
              <span className="caps-wide block text-right text-[clamp(3.6rem,10.5vw,10rem)]">like you.</span>
            </h1>
            <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
              <p className="max-w-sm text-paper/75">{settings.tagline}</p>
              <div className="flex flex-wrap gap-2">
                {categories.slice(0, 2).map((c, i) => (
                  <Link
                    key={c.id}
                    href={`/category/${c.slug}`}
                    className={cn(
                      'group inline-flex h-12 items-center gap-3 rounded-full pl-6 pr-2 text-sm font-semibold transition-colors',
                      i === 0 ? 'bg-lime text-forest-deep hover:bg-paper' : 'bg-paper/10 text-paper ring-1 ring-paper/30 hover:bg-paper/20',
                    )}
                  >
                    Shop {c.name}
                    <span className={cn('flex size-8 items-center justify-center rounded-full transition-transform group-hover:translate-x-0.5', i === 0 ? 'bg-forest-deep text-lime' : 'bg-paper/15')}>
                      <ArrowRight className="size-4" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {lead && <HeroTile product={lead} backdrop="#d4ef6a" sticker className="aspect-[4/5] lg:col-span-3 lg:row-span-4 lg:aspect-auto" delay={150} />}
          {second && <HeroTile product={second} className="aspect-[4/5] lg:col-span-2 lg:row-span-3 lg:aspect-auto" delay={260} />}
          {third && <HeroTile product={third} backdrop="#e9d5cd" className="aspect-[4/5] lg:col-span-2 lg:row-span-3 lg:aspect-auto" delay={360} />}
          <div className="flex flex-col justify-between rounded-[4px] bg-ink p-5 text-paper lg:col-span-3 lg:row-span-2">
            <Truck className="size-6 text-lime" strokeWidth={1.5} />
            <div>
              <p className="caps-wide text-3xl">{fastest?.estimatedDays ?? '1–2 days'}</p>
              <p className="mt-1 text-sm text-paper/60">{fastest?.name} delivery · cash on delivery everywhere</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Marquee ---------- */}
      <div className="mt-14 -rotate-1 overflow-hidden bg-lime py-4 text-forest-deep">
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex gap-8" aria-hidden={copy === 1}>
              {words.map((w) => (
                <span key={`${copy}-${w}`} className="caps-wide flex items-center gap-8 text-[2rem]">
                  {w}
                  <span className="display text-3xl italic">✺</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Departments ---------- */}
      <section className="mx-auto max-w-[1440px] px-5 pt-24 md:px-10">
        <Heading kicker="01 — Departments" title="Shop by" italic="mood" />
        <div className="mt-10 grid gap-3 md:grid-cols-3">
          {categories.map((c, i) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group relative block overflow-hidden rounded-[4px]">
              <ProductImage image={c.image} className={cn('aspect-[3/4] w-full transition-transform duration-700 group-hover:scale-[1.04]')} backdrop={['#e6e0d3', '#dfe4dc', '#ece0da'][i % 3]} size="lg" />
              <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
                <span className="eyebrow rounded-full bg-paper/90 px-3 py-1.5">{c.productCount} pieces</span>
                <span className="caps-wide text-xl text-foreground/25">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="caps-wide text-[clamp(2.4rem,5vw,4.2rem)]">{c.name}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {c.children.map((x) => (
                    <span key={x.id} className="rounded-full bg-paper/90 px-3 py-1 text-xs backdrop-blur transition-colors group-hover:bg-paper">
                      {x.name}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- The edit ---------- */}
      <section className="mx-auto max-w-[1440px] px-5 pt-28 md:px-10">
        <Heading kicker="02 — Picked for you" title="The" italic="edit" href="/search?featured=true" linkLabel="Shop the edit" />
        <div className="mt-12">
          <ProductGrid products={featured.slice(0, 8)} numbered />
        </div>
      </section>

      {/* ---------- Lookbook split ---------- */}
      {spotlight && (
        <section className="mx-auto mt-28 max-w-[1440px] px-5 md:px-10">
          <div className="grid overflow-hidden rounded-[4px] bg-ink text-paper lg:grid-cols-2">
            <ProductImage image={spotlight.image} backdrop="#e9d5cd" className="aspect-[4/5] w-full lg:aspect-auto lg:min-h-[640px]" size="lg" />
            <div className="flex flex-col justify-between gap-12 p-8 md:p-14">
              <p className="eyebrow text-paper/50">03 — Lookbook</p>
              <div>
                <p className="display text-[clamp(3.2rem,6vw,6rem)]">
                  Evenings, <em className="text-lime">sorted.</em>
                </p>
                <p className="mt-6 max-w-md text-paper/65">
                  Gowns, corsets and statement heels for weddings, Eid dinners and everything after. {spotlight.title}, from {formatMoney(spotlight.price)}.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={`/products/${spotlight.slug}`} className="inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-forest-deep hover:bg-paper">
                  Shop the look <ArrowUpRight className="size-4" />
                </Link>
                <Link href={`/category/${spotlight.primaryCategory.slug}`} className="inline-flex h-12 items-center rounded-full px-6 text-sm ring-1 ring-paper/30 hover:bg-paper/10">
                  All {spotlight.primaryCategory.name.toLowerCase()}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ---------- Just arrived rail ---------- */}
      <section className="mx-auto max-w-[1440px] px-5 pt-28 md:px-10">
        <Heading kicker="04 — Fresh drops" title="Just" italic="landed" href="/search?sort=newest" linkLabel="See all new" />
      </section>
      <div className="mx-auto mt-10 max-w-[1440px] overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:px-10">
        <div className="flex gap-4">
          {newest.map((p) => (
            <ProductCard key={p.id} product={p} className="w-[64vw] shrink-0 sm:w-[36vw] lg:w-[22vw] xl:w-[19rem]" />
          ))}
        </div>
      </div>

      {/* ---------- Payment & delivery (from settings) ---------- */}
      <section className="mx-auto mt-24 grid max-w-[1440px] gap-3 px-5 md:grid-cols-3 md:px-10">
        <div className="rounded-[4px] bg-card p-7 ring-1 ring-border">
          <Banknote className="size-7 text-forest" strokeWidth={1.25} />
          <p className="caps-wide mt-8 text-2xl">Cash on delivery</p>
          <p className="mt-2 text-sm text-muted-foreground">Check your parcel at the door, then pay the rider.</p>
        </div>
        <div className="rounded-[4px] bg-card p-7 ring-1 ring-border">
          <CreditCard className="size-7 text-forest" strokeWidth={1.25} />
          <p className="caps-wide mt-8 text-2xl">Pay online</p>
          <p className="mt-2 text-sm text-muted-foreground">bKash, Nagad, Rocket and cards through a secure gateway.</p>
        </div>
        <div className="rounded-[4px] bg-forest p-7 text-paper">
          <Truck className="size-7 text-lime" strokeWidth={1.25} />
          <p className="caps-wide mt-8 text-2xl">Delivery</p>
          <ul className="mt-3 space-y-1.5 text-sm text-paper/75">
            {settings.deliveryOptions.map((d) => (
              <li key={d.id} className="flex justify-between gap-3 border-b border-paper/10 pb-1.5">
                <span>{d.name}{d.estimatedDays && ` · ${d.estimatedDays}`}</span>
                <span className="tabular font-mono text-paper">{formatMoney(d.fee)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
