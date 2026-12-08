'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Banknote, Check, CreditCard, Loader2, Lock } from 'lucide-react';
import { checkoutSchema, formatMoney, type Address, type CheckoutRequest } from '@zyvran/contracts';
import type { CheckoutViewProps } from '@zyvran/template-contract';
import { cn } from '@zyvran/ui/lib/utils';
import { Field, inputClass } from '../components/field';
import { ProductImage } from '../components/product-art';

type AddressFields = CheckoutRequest['shippingAddress'];
const EMPTY_ADDRESS: AddressFields = { fullName: '', phone: '', line1: '', line2: '', area: '', city: 'Dhaka', postalCode: '', country: 'BD' };
const fromSaved = (a: Address): AddressFields => ({ fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 ?? '', area: a.area, city: a.city, postalCode: a.postalCode ?? '', country: 'BD' });

function Step({ index, title, children, aside }: { index: string; title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-t border-foreground/15 pt-8">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="display text-3xl">
          <span className="eyebrow mr-3 align-middle text-muted-foreground">{index}</span>
          {title}
        </h2>
        {aside}
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Choice({ checked, onSelect, children, disabled }: { checked: boolean; onSelect: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'relative flex w-full items-start gap-4 rounded-[var(--radius)] border bg-card p-4 text-left transition-all',
        checked ? 'border-forest ring-[3px] ring-forest/12' : 'border-input hover:border-foreground/40',
      )}
    >
      <span className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border', checked ? 'border-forest bg-forest text-paper' : 'border-input')}>
        {checked && <Check className="size-3" strokeWidth={3} />}
      </span>
      <span className="flex-1">{children}</span>
    </button>
  );
}

export function CheckoutView({ cart, options, user, savedAddresses, quote, deliveryOptionId, onDeliveryChange, submitting, onSubmit }: CheckoutViewProps) {
  const guestEmail = options.contactMethods.includes('email');
  const guestPhone = options.contactMethods.includes('sms');
  const defaultSaved = savedAddresses.find((a) => a.isDefault) ?? savedAddresses[0];

  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [addressId, setAddressId] = useState<string | 'new'>(defaultSaved?.id ?? 'new');
  const [address, setAddress] = useState<AddressFields>(defaultSaved ? fromSaved(defaultSaved) : { ...EMPTY_ADDRESS, fullName: user?.name ?? '' });
  const [paymentMethod, setPaymentMethod] = useState(options.paymentMethods[0]?.code ?? '');
  const [note, setNote] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string>();

  const setField = (k: keyof AddressFields, v: string) => setAddress((a) => ({ ...a, [k]: v }));
  const err = (path: string) => errors[path];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(undefined);
    const raw = {
      contact: user ? (phone ? { phone } : undefined) : { email: email.trim() || undefined, phone: phone.trim() || undefined },
      shippingAddress: { ...address, line2: address.line2 || undefined, postalCode: address.postalCode || undefined },
      deliveryOptionId,
      paymentMethod,
      customerNote: note.trim() || undefined,
      saveAddress: Boolean(user && addressId === 'new' && saveAddress),
    };
    const parsed = checkoutSchema.safeParse(raw);
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[issue.path.join('.') || 'contact'] ??= issue.message;
      setErrors(next);
      document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setErrors({});
    const result = await onSubmit(parsed.data);
    if (result.fieldErrors) setErrors(result.fieldErrors);
    if (result.error) setFormError(result.error);
  };

  if (!options.available) {
    return (
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <h1 className="display text-5xl">Checkout is closed</h1>
        <p className="mt-4 text-muted-foreground">{options.unavailableReason}</p>
        {options.isGuest && !options.guestCheckoutEnabled && (
          <Link href="/sign-in?next=/checkout" className="mt-8 inline-flex h-12 items-center rounded-full bg-forest px-7 text-sm text-paper">Sign in</Link>
        )}
      </div>
    );
  }

  const input = (path: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input id={path} aria-invalid={Boolean(err(path))} className={inputClass} {...props} />
  );

  return (
    <form onSubmit={submit} noValidate className="mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-8">
        <h1 className="caps-wide text-[clamp(2.6rem,7vw,5.5rem)]">Checkout</h1>
        <p className="eyebrow flex items-center gap-2 text-muted-foreground">
          <Lock className="size-3" /> Secure checkout
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-7">
          <Step
            index="01"
            title="Contact"
            aside={!user && <Link href="/sign-in?next=/checkout" className="link-underline text-sm">Have an account? Sign in</Link>}
          >
            {user ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[var(--radius)] bg-accent/60 px-4 py-3 text-sm">
                  <p className="text-muted-foreground">Signed in as</p>
                  <p className="font-medium">{user.email}</p>
                </div>
                <Field label="Phone (optional)" htmlFor="contact.phone" error={err('contact.phone')} hint={user.phoneVerified ? 'We also text order updates to your verified number.' : undefined}>
                  {input('contact.phone', { value: phone, onChange: (e) => setPhone(e.target.value), inputMode: 'tel', placeholder: '01XXXXXXXXX' })}
                </Field>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {guestPhone && (
                    <Field label="Mobile number" htmlFor="contact.phone" error={err('contact.phone')} hint="Order updates by SMS">
                      {input('contact.phone', { value: phone, onChange: (e) => setPhone(e.target.value), inputMode: 'tel', placeholder: '01XXXXXXXXX', autoComplete: 'tel' })}
                    </Field>
                  )}
                  {guestEmail && (
                    <Field label="Email" htmlFor="contact.email" error={err('contact.email')} hint="Order updates by email">
                      {input('contact.email', { value: email, onChange: (e) => setEmail(e.target.value), type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })}
                    </Field>
                  )}
                </div>
                <p className={cn('mt-3 text-xs', err('contact') ? 'text-destructive' : 'text-muted-foreground')}>
                  {err('contact') ?? (guestEmail && guestPhone ? 'Give at least one. We send updates to whichever you give.' : 'We send order updates here.')}
                </p>
              </>
            )}
          </Step>

          <Step index="02" title="Delivery address">
            {savedAddresses.length > 0 && (
              <div className="mb-6 grid gap-3 sm:grid-cols-2" role="radiogroup">
                {savedAddresses.map((a) => (
                  <Choice key={a.id} checked={addressId === a.id} onSelect={() => { setAddressId(a.id); setAddress(fromSaved(a)); }}>
                    <span className="flex items-center gap-2 text-sm font-medium">{a.label ?? 'Address'}{a.isDefault && <span className="eyebrow text-[0.6rem] text-muted-foreground">Default</span>}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{a.line1}, {a.area}, {a.city}</span>
                  </Choice>
                ))}
                <Choice checked={addressId === 'new'} onSelect={() => { setAddressId('new'); setAddress({ ...EMPTY_ADDRESS, fullName: user?.name ?? '' }); }}>
                  <span className="text-sm font-medium">New address</span>
                  <span className="mt-1 block text-sm text-muted-foreground">Deliver somewhere else</span>
                </Choice>
              </div>
            )}
            {addressId === 'new' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name" htmlFor="shippingAddress.fullName" error={err('shippingAddress.fullName')}>
                  {input('shippingAddress.fullName', { value: address.fullName, onChange: (e) => setField('fullName', e.target.value), autoComplete: 'name' })}
                </Field>
                <Field label="Phone for the rider" htmlFor="shippingAddress.phone" error={err('shippingAddress.phone')}>
                  {input('shippingAddress.phone', { value: address.phone, onChange: (e) => setField('phone', e.target.value), inputMode: 'tel', placeholder: '01XXXXXXXXX' })}
                </Field>
                <Field label="House, road" htmlFor="shippingAddress.line1" error={err('shippingAddress.line1')} className="sm:col-span-2">
                  {input('shippingAddress.line1', { value: address.line1, onChange: (e) => setField('line1', e.target.value), placeholder: 'House 12, Road 7', autoComplete: 'address-line1' })}
                </Field>
                <Field label="Apartment, landmark (optional)" htmlFor="shippingAddress.line2" className="sm:col-span-2">
                  {input('shippingAddress.line2', { value: address.line2 ?? '', onChange: (e) => setField('line2', e.target.value) })}
                </Field>
                <Field label="Area" htmlFor="shippingAddress.area" error={err('shippingAddress.area')}>
                  {input('shippingAddress.area', { value: address.area, onChange: (e) => setField('area', e.target.value), placeholder: 'Dhanmondi' })}
                </Field>
                <div className="grid grid-cols-[1fr_7rem] gap-4">
                  <Field label="City" htmlFor="shippingAddress.city" error={err('shippingAddress.city')}>
                    {input('shippingAddress.city', { value: address.city, onChange: (e) => setField('city', e.target.value), autoComplete: 'address-level2' })}
                  </Field>
                  <Field label="Postcode" htmlFor="shippingAddress.postalCode">
                    {input('shippingAddress.postalCode', { value: address.postalCode ?? '', onChange: (e) => setField('postalCode', e.target.value), inputMode: 'numeric' })}
                  </Field>
                </div>
                {user && (
                  <label className="flex items-center gap-2 text-sm sm:col-span-2">
                    <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="size-4 accent-[var(--forest)]" />
                    Save this address to my account
                  </label>
                )}
              </div>
            )}
          </Step>

          <Step index="03" title="Delivery">
            <div className="grid gap-3" role="radiogroup">
              {options.deliveryOptions.map((d) => (
                <Choice key={d.id} checked={deliveryOptionId === d.id} onSelect={() => onDeliveryChange(d.id)}>
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="font-medium">{d.name}</span>
                    <span className="tabular font-mono text-sm">{formatMoney(d.fee)}</span>
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {d.description}
                    {d.estimatedDays && ` · ${d.estimatedDays}`}
                  </span>
                </Choice>
              ))}
            </div>
          </Step>

          <Step index="04" title="Payment">
            <div className="grid gap-3" role="radiogroup">
              {options.paymentMethods.map((m) => (
                <Choice key={m.code} checked={paymentMethod === m.code} onSelect={() => setPaymentMethod(m.code)}>
                  <span className="flex items-center justify-between gap-4">
                    <span className="font-medium">{m.displayName}</span>
                    {m.type === 'offline' ? <Banknote className="size-5 text-muted-foreground" strokeWidth={1.5} /> : <CreditCard className="size-5 text-muted-foreground" strokeWidth={1.5} />}
                  </span>
                  {m.description && <span className="mt-1 block text-sm text-muted-foreground">{m.description}</span>}
                </Choice>
              ))}
            </div>
            <Field label="Note for us (optional)" htmlFor="customerNote" className="mt-6">
              <textarea id="customerNote" value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={cn(inputClass, 'h-auto py-3')} placeholder="Delivery instructions, gift message…" />
            </Field>
          </Step>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-[2px] bg-card p-6 ring-1 ring-border md:p-8">
            <p className="display text-2xl">Your order</p>
            <ul className="mt-6 max-h-[19rem] space-y-4 overflow-y-auto pr-1">
              {cart.items.map((i) => (
                <li key={i.id} className="flex gap-4">
                  <div className="relative w-16 shrink-0 overflow-hidden rounded-[2px]">
                    <ProductImage image={i.image} className="aspect-[4/5] w-full" size="sm" />
                    <span className="tabular absolute -right-0 -top-0 flex size-5 items-center justify-center rounded-bl bg-ink font-mono text-[0.65rem] text-paper">{i.quantity}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display">{i.title}</p>
                    {i.variantTitle && <p className="text-xs text-muted-foreground">{i.variantTitle}</p>}
                  </div>
                  <p className="tabular font-mono text-sm">{formatMoney(i.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular font-mono">{formatMoney(quote?.subtotal ?? cart.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="tabular font-mono">{quote ? formatMoney(quote.deliveryFee) : '—'}</dd>
              </div>
            </dl>
            <div className="mt-5 flex items-baseline justify-between border-t border-border pt-5">
              <span className="font-medium">Total</span>
              <span className="tabular font-mono text-2xl">{formatMoney(quote?.total ?? cart.subtotal)}</span>
            </div>
            {formError && <p className="mt-5 rounded-[var(--radius)] bg-destructive/8 px-4 py-3 text-sm text-destructive">{formError}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-forest py-4 text-sm font-medium text-paper hover:bg-forest-deep disabled:opacity-70"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : options.paymentMethods.find((m) => m.code === paymentMethod)?.type === 'online' ? 'Continue to payment' : 'Place order'}
            </button>
            <p className="mt-4 text-center text-xs text-muted-foreground">You can cancel any time before your order ships.</p>
          </div>
        </aside>
      </div>
    </form>
  );
}
