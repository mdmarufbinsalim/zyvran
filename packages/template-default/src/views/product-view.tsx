'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Check, ChevronRight, Loader2, ShieldCheck, Truck } from 'lucide-react';
import type { ProductVariant } from '@zyvran/contracts';
import type { ProductViewProps } from '@zyvran/template-contract';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@zyvran/ui/components/accordion';
import { cn } from '@zyvran/ui/lib/utils';
import { Price, discountPercent } from '../components/price';
import { ProductCard } from '../components/product-card';
import { ProductImage } from '../components/product-art';
import { QuantityStepper } from '../components/quantity-stepper';
import { SectionHeading } from '../components/field';

export function ProductView({ product, breadcrumb, related, onAddToCart }: ProductViewProps) {
  const firstAvailable = product.variants.find((v) => v.stockLevel !== 'out_of_stock') ?? product.variants[0];
  const [selected, setSelected] = useState<Record<string, string>>(firstAvailable.options);
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [state, setState] = useState<{ status: 'idle' | 'adding' | 'added' | 'error'; message?: string }>({ status: 'idle' });

  const variant: ProductVariant | undefined = useMemo(
    () => product.variants.find((v) => Object.entries(selected).every(([k, val]) => v.options[k] === val)),
    [product.variants, selected],
  );
  const soldOut = !variant || variant.stockLevel === 'out_of_stock';
  const maxQty = variant?.lowStockQuantity ?? 10;
  const off = variant ? discountPercent(variant.price, variant.compareAtPrice) : null;

  /** Is there a sellable variant with this option value, given the other selections? */
  const valueAvailable = (name: string, value: string) =>
    product.variants.some((v) => v.options[name] === value && v.stockLevel !== 'out_of_stock' && Object.entries(selected).every(([k, val]) => k === name || v.options[k] === val));

  const add = async () => {
    if (!variant) return;
    setState({ status: 'adding' });
    const result = await onAddToCart(variant.id, quantity);
    setState(result.error ? { status: 'error', message: result.error } : { status: 'added' });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 md:px-10">
      <nav className="eyebrow flex flex-wrap items-center gap-1.5 pt-8 text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        {breadcrumb.map((b) => (
          <span key={b.id} className="flex items-center gap-1.5">
            <ChevronRight className="size-3" />
            <Link href={`/category/${b.slug}`} className="hover:text-foreground">{b.name}</Link>
          </span>
        ))}
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Gallery */}
        <div className="lg:col-span-7">
          <div className="grid gap-3 md:grid-cols-[5.5rem_1fr]">
            <div className="order-2 flex gap-3 md:order-1 md:flex-col">
              {product.images.map((img, i) => (
                <button
                  key={img.key}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  className={cn('relative w-20 overflow-hidden rounded-[2px] transition-opacity md:w-full', i === imageIndex ? 'ring-1 ring-foreground ring-offset-2 ring-offset-background' : 'opacity-60 hover:opacity-100')}
                  aria-label={`Show image ${i + 1}`}
                >
                  <ProductImage image={img} className="aspect-square w-full" size="sm" />
                </button>
              ))}
            </div>
            <div className="relative order-1 overflow-hidden rounded-[2px] md:order-2">
              <ProductImage image={product.images[imageIndex]} label={product.primaryCategory.name} className="aspect-[4/5] w-full" size="lg" />
              {off && <span className="eyebrow absolute left-4 top-4 rounded-full bg-sale px-3 py-1.5 text-paper">Save {off}%</span>}
            </div>
          </div>
        </div>

        {/* Buy box */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <p className="eyebrow text-muted-foreground">{product.primaryCategory.name}</p>
            <h1 className="display mt-3 text-[clamp(2.4rem,4.5vw,3.75rem)] text-balance">{product.title}</h1>
            <div className="mt-5 text-2xl">
              {variant ? <Price price={variant.price} compareAt={variant.compareAtPrice} /> : <Price price={product.price} from />}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">Price includes VAT. Delivery calculated at checkout.</p>

            {product.options.map((option) => (
              <fieldset key={option.name} className="mt-8">
                <legend className="flex w-full justify-between text-sm">
                  <span className="font-medium">{option.name}</span>
                  <span className="text-muted-foreground">{selected[option.name]}</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {option.values.map((value) => {
                    const isSelected = selected[option.name] === value;
                    const available = valueAvailable(option.name, value);
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setSelected((s) => ({ ...s, [option.name]: value }));
                          setQuantity(1);
                          setState({ status: 'idle' });
                        }}
                        className={cn(
                          'h-11 min-w-12 rounded-full border px-5 text-sm transition-all',
                          isSelected ? 'border-foreground bg-foreground text-background' : 'border-foreground/20 hover:border-foreground',
                          !available && !isSelected && 'text-muted-foreground line-through decoration-1',
                        )}
                        aria-pressed={isSelected}
                      >
                        {value}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <div className="mt-8 flex items-center gap-2 text-sm">
              <span className={cn('size-2 rounded-full', soldOut ? 'bg-muted-foreground' : variant?.stockLevel === 'low_stock' ? 'bg-gold' : 'bg-forest')} />
              {soldOut ? 'Sold out' : variant?.stockLevel === 'low_stock' ? `Only ${variant.lowStockQuantity} left` : 'In stock, ready to ship'}
              {variant && <span className="tabular ml-auto font-mono text-xs text-muted-foreground">SKU {variant.sku}</span>}
            </div>

            <div className="mt-4 flex gap-3">
              <QuantityStepper value={quantity} max={Math.max(1, maxQty)} onChange={setQuantity} disabled={soldOut} />
              <button
                type="button"
                onClick={add}
                disabled={soldOut || state.status === 'adding'}
                className="group inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-forest text-sm font-medium text-paper transition-colors hover:bg-forest-deep disabled:cursor-not-allowed disabled:bg-muted-foreground/40"
              >
                {state.status === 'adding' ? <Loader2 className="size-4 animate-spin" /> : soldOut ? 'Sold out' : 'Add to bag'}
              </button>
            </div>

            <div aria-live="polite" className="min-h-14 pt-3">
              {state.status === 'added' && (
                <div className="flex animate-rise items-center justify-between rounded-[var(--radius)] border border-forest/25 bg-forest/5 px-4 py-3 text-sm">
                  <span className="flex items-center gap-2 text-forest">
                    <Check className="size-4" /> Added to your bag
                  </span>
                  <Link href="/cart" className="inline-flex items-center gap-1 font-medium text-forest">
                    View bag <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              )}
              {state.status === 'error' && <p className="rounded-[var(--radius)] bg-destructive/8 px-4 py-3 text-sm text-destructive">{state.message}</p>}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-start gap-3 rounded-[var(--radius)] bg-accent/60 p-4">
                <Truck className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                <span>Delivery to all 64 districts</span>
              </div>
              <div className="flex items-start gap-3 rounded-[var(--radius)] bg-accent/60 p-4">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} />
                <span>Pay on delivery or online</span>
              </div>
            </div>

            <Accordion type="multiple" defaultValue={['details']} className="mt-8 border-t border-foreground/15">
              <AccordionItem value="details">
                <AccordionTrigger className="font-display text-lg">Details</AccordionTrigger>
                <AccordionContent>
                  <div className="prose-sm text-foreground/75 [&_p]:leading-relaxed" dangerouslySetInnerHTML={{ __html: product.description }} />
                  {product.categories.length > 1 && (
                    <p className="mt-3 text-xs text-muted-foreground">Also in {product.categories.slice(1).map((c) => c.name).join(', ')}</p>
                  )}
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery">
                <AccordionTrigger className="font-display text-lg">Delivery & returns</AccordionTrigger>
                <AccordionContent className="text-foreground/75">
                  Orders are packed within a day. You can cancel any time before your order ships. Check your parcel at the door before paying the rider.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="pt-28">
          <SectionHeading title="You may also like" />
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {related.slice(0, 4).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
