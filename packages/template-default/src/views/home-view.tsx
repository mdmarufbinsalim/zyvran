import Link from 'next/link';
import { ArrowRight, Banknote, CreditCard, Truck } from 'lucide-react';
import { formatMoney } from '@zyvran/contracts';
import type { HomeViewProps } from '@zyvran/template-contract';
import { Price } from '../components/price';
import { ProductCard, ProductGrid } from '../components/product-card';
import { ProductImage } from '../components/product-art';
import { SectionHeading } from '../components/field';

export function HomeView({ settings, categories, featured, newest }: HomeViewProps) {
  const heroProducts = featured.slice(0, 3);
  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="grain relative overflow-hidden">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-16 pt-12 md:px-10 lg:grid-cols-12 lg:pb-24 lg:pt-20">
          <div className="lg:col-span-6 lg:pt-6">
            <p className="eyebrow animate-rise text-muted-foreground">Est. Dhaka · Delivering to all 64 districts</p>
            <h1 className="display mt-6 animate-rise text-[clamp(3.2rem,8.5vw,7.4rem)] [animation-delay:80ms]">
              Good things,
              <br />
              <em className="text-forest">delivered</em> across
              <br />
              Bangladesh.
            </h1>
            <p className="mt-8 max-w-md animate-rise text-lg text-foreground/70 [animation-delay:160ms]">{settings.tagline}</p>
            <div className="mt-10 flex animate-rise flex-wrap items-center gap-3 [animation-delay:240ms]">
              <Link href="/search" className="group inline-flex h-12 items-center gap-3 rounded-full bg-forest pl-6 pr-2 text-sm font-medium text-paper transition-colors hover:bg-forest-deep">
                Shop everything
                <span className="flex size-8 items-center justify-center rounded-full bg-paper/15 transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="size-4" />
                </span>
              </Link>
              <Link href="#categories" className="inline-flex h-12 items-center rounded-full border border-foreground/20 px-6 text-sm font-medium hover:bg-accent">
                Browse categories
              </Link>
            </div>
          </div>

          {/* Staggered product tiles with pinned price labels. */}
          <div className="relative min-h-[420px] lg:col-span-6">
            {heroProducts.map((p, i) => (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className={[
                  'group absolute animate-rise overflow-hidden rounded-[2px] shadow-[0_30px_60px_-30px_rgba(27,26,23,0.45)]',
                  i === 0 && 'left-0 top-4 w-[52%] [animation-delay:200ms]',
                  i === 1 && 'right-0 top-0 w-[40%] [animation-delay:320ms]',
                  i === 2 && 'bottom-0 right-[14%] w-[44%] [animation-delay:440ms]',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <ProductImage image={p.image} label={p.primaryCategory.name} className="aspect-[4/5] w-full transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute bottom-3 left-3 rounded-[2px] bg-paper px-3 py-2 shadow-sm">
                  <p className="max-w-[12rem] truncate font-display text-sm">{p.title}</p>
                  <Price price={p.price} compareAt={p.compareAtPrice} className="text-xs" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Marquee of categories ---------- */}
      <div className="overflow-hidden border-y border-foreground/15 bg-background py-4">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex gap-10" aria-hidden={copy === 1}>
              {categories.flatMap((c) => [c, ...c.children]).map((c) => (
                <Link key={`${copy}-${c.id}`} href={`/category/${c.slug}`} className="display flex items-center gap-10 text-3xl text-foreground/80 hover:text-forest">
                  {c.name}
                  <span className="text-base text-gold">✦</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- Categories ---------- */}
      <section id="categories" className="mx-auto max-w-[1440px] scroll-mt-24 px-5 pt-24 md:px-10">
        <SectionHeading index="01" title="Shop by category" />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c, i) => (
            <Link key={c.id} href={`/category/${c.slug}`} className="group relative block overflow-hidden rounded-[2px]">
              <ProductImage image={c.image} className="aspect-[3/4] w-full transition-transform duration-700 group-hover:scale-105" size="lg" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-paper">
                <p className="eyebrow text-paper/70">
                  {String(i + 1).padStart(2, '0')} · {c.productCount} products
                </p>
                <p className="display mt-2 text-4xl">{c.name}</p>
                <p className="mt-2 line-clamp-1 text-sm text-paper/75">{c.children.map((x) => x.name).join(' · ')}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Featured ---------- */}
      <section className="mx-auto max-w-[1440px] px-5 pt-24 md:px-10">
        <SectionHeading
          index="02"
          title="Featured this week"
          action={
            <Link href="/search?featured=true" className="link-underline hidden text-sm sm:block">
              View all
            </Link>
          }
        />
        <div className="mt-10">
          <ProductGrid products={featured.slice(0, 8)} numbered />
        </div>
      </section>

      {/* ---------- Payment & delivery band (from settings) ---------- */}
      <section className="grain mt-28 bg-forest text-paper">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:px-10 lg:grid-cols-12">
          <p className="display text-4xl text-balance lg:col-span-5 lg:text-6xl">
            Pay when it <em className="text-[#9cc5a8]">arrives</em>, or online in seconds.
          </p>
          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7 lg:pt-3">
            <div>
              <Banknote className="size-7 text-[#9cc5a8]" strokeWidth={1.25} />
              <p className="mt-4 font-display text-xl">Cash on delivery</p>
              <p className="mt-2 text-sm text-paper/65">Check your order at the door, then pay the rider.</p>
            </div>
            <div>
              <CreditCard className="size-7 text-[#9cc5a8]" strokeWidth={1.25} />
              <p className="mt-4 font-display text-xl">bKash, Nagad & cards</p>
              <p className="mt-2 text-sm text-paper/65">Secure online payment through trusted gateways.</p>
            </div>
            <div>
              <Truck className="size-7 text-[#9cc5a8]" strokeWidth={1.25} />
              <p className="mt-4 font-display text-xl">Delivery options</p>
              <ul className="mt-2 space-y-1 text-sm text-paper/65">
                {settings.deliveryOptions.map((d) => (
                  <li key={d.id} className="flex justify-between gap-3">
                    <span>{d.name}{d.estimatedDays && ` · ${d.estimatedDays}`}</span>
                    <span className="tabular font-mono text-paper/85">{formatMoney(d.fee)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Newest, horizontal rail ---------- */}
      <section className="mx-auto max-w-[1440px] px-5 pt-24 md:px-10">
        <SectionHeading
          index="03"
          title="Just arrived"
          action={
            <Link href="/search?sort=newest" className="link-underline hidden text-sm sm:block">
              See what&apos;s new
            </Link>
          }
        />
      </section>
      <div className="mx-auto mt-10 max-w-[1440px] overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:px-10">
        <div className="flex gap-5">
          {newest.map((p) => (
            <ProductCard key={p.id} product={p} className="w-[62vw] shrink-0 sm:w-[34vw] lg:w-[22vw] xl:w-[19rem]" />
          ))}
        </div>
      </div>
    </>
  );
}
