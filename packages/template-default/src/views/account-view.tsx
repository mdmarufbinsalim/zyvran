'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Loader2, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { addressInputSchema, formatDate, formatMoney, type Address, type AddressInput } from '@zyvran/contracts';
import type { AccountViewProps } from '@zyvran/template-contract';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@zyvran/ui/components/dialog';
import { cn } from '@zyvran/ui/lib/utils';
import { Field, inputClass } from '../components/field';
import { OrderStatusBadge } from '../components/status-badge';

export function AccountView({ user, recentOrders, addresses, onUpdateProfile, onSaveAddress, onDeleteAddress }: AccountViewProps) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [profileState, setProfileState] = useState<{ busy?: boolean; msg?: string; error?: string }>({});
  const [editing, setEditing] = useState<Address | 'new' | null>(null);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileState({ busy: true });
    const r = await onUpdateProfile({ name, ...(phone ? { phone } : {}) });
    setProfileState(r.error ? { error: r.fieldErrors?.phone ?? r.error } : { msg: 'Saved' });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 pt-10 md:px-10 md:pt-14">
      <div className="border-b border-foreground/15 pb-8">
        <p className="eyebrow text-muted-foreground">Your account</p>
        <h1 className="caps-wide mt-3 text-[clamp(2.6rem,7vw,5.5rem)]">
          Hello, <em className="text-forest">{user.name.split(' ')[0]}.</em>
        </h1>
      </div>

      <div className="grid gap-14 pt-10 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <div className="flex items-end justify-between">
            <h2 className="display text-3xl">Recent orders</h2>
            <Link href="/account/orders" className="link-underline text-sm">All orders</Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="mt-6 rounded-[2px] bg-accent/60 p-8 text-center">
              <p className="font-display text-xl">No orders yet</p>
              <Link href="/" className="mt-3 inline-flex items-center gap-1 text-sm text-forest">Start shopping <ArrowRight className="size-3.5" /></Link>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-border border-y border-border">
              {recentOrders.map((o) => (
                <li key={o.id}>
                  <Link href={`/account/orders/${o.orderNumber}`} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-5 sm:grid-cols-[9rem_1fr_auto_auto]">
                    <span className="tabular font-mono text-sm">{o.orderNumber}</span>
                    <span className="text-sm text-muted-foreground sm:order-none">{formatDate(o.placedAt)} · {o.itemCount} items</span>
                    <OrderStatusBadge status={o.status} />
                    <span className="tabular text-right font-mono text-sm">{formatMoney(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-12 lg:col-span-5">
          <section>
            <h2 className="display text-3xl">Profile</h2>
            <form onSubmit={saveProfile} className="mt-6 space-y-4">
              <Field label="Name" htmlFor="name">
                <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Field label="Email" htmlFor="email" hint="From your Google account">
                <input id="email" className={cn(inputClass, 'text-muted-foreground')} value={user.email} disabled />
              </Field>
              <Field
                label="Mobile number"
                htmlFor="phone"
                error={profileState.error}
                hint={user.phone ? (user.phoneVerified ? 'Verified · gets SMS order updates' : 'Not verified yet') : 'Add a number for SMS updates'}
              >
                <input id="phone" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="01XXXXXXXXX" />
              </Field>
              <div className="flex items-center gap-3">
                <button type="submit" disabled={profileState.busy} className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm text-background">
                  {profileState.busy && <Loader2 className="size-4 animate-spin" />} Save
                </button>
                {profileState.msg && <span className="text-sm text-forest">{profileState.msg}</span>}
              </div>
            </form>
          </section>

          <section>
            <div className="flex items-end justify-between">
              <h2 className="display text-3xl">Addresses</h2>
              <button type="button" onClick={() => setEditing('new')} className="inline-flex items-center gap-1 text-sm text-forest">
                <Plus className="size-4" /> Add
              </button>
            </div>
            <ul className="mt-6 space-y-3">
              {addresses.map((a) => (
                <li key={a.id} className="flex items-start gap-4 rounded-[2px] bg-card p-4 ring-1 ring-border">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} />
                  <div className="flex-1 text-sm">
                    <p className="font-medium">
                      {a.label ?? a.fullName} {a.isDefault && <span className="eyebrow ml-1 text-[0.6rem] text-forest">Default</span>}
                    </p>
                    <p className="text-muted-foreground">{a.line1}, {a.area}, {a.city}</p>
                  </div>
                  <button type="button" onClick={() => setEditing(a)} aria-label="Edit address" className="text-muted-foreground hover:text-foreground"><Pencil className="size-4" /></button>
                  <button type="button" onClick={() => onDeleteAddress(a.id)} aria-label="Delete address" className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button>
                </li>
              ))}
              {addresses.length === 0 && <li className="text-sm text-muted-foreground">No saved addresses. Add one here or at checkout.</li>}
            </ul>
          </section>
        </aside>
      </div>

      <AddressDialog
        address={editing}
        onClose={() => setEditing(null)}
        onSave={async (input) => {
          const r = await onSaveAddress(input, editing && editing !== 'new' ? editing.id : undefined);
          if (!r.error) setEditing(null);
          return r;
        }}
        defaults={{ fullName: user.name, phone: user.phone ?? '' }}
      />
    </div>
  );
}

function AddressDialog({
  address,
  onClose,
  onSave,
  defaults,
}: {
  address: Address | 'new' | null;
  onClose: () => void;
  onSave: (input: AddressInput) => Promise<{ error?: string; fieldErrors?: Record<string, string> }>;
  defaults: { fullName: string; phone: string };
}) {
  const initial = address && address !== 'new' ? address : null;
  const key = initial?.id ?? (address ? 'new' : 'closed');
  return (
    <Dialog open={address !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-background sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="display text-3xl">{initial ? 'Edit address' : 'New address'}</DialogTitle>
        </DialogHeader>
        <AddressForm key={key} initial={initial} defaults={defaults} onSave={onSave} />
      </DialogContent>
    </Dialog>
  );
}

function AddressForm({ initial, defaults, onSave }: { initial: Address | null; defaults: { fullName: string; phone: string }; onSave: (input: AddressInput) => Promise<{ error?: string; fieldErrors?: Record<string, string> }> }) {
  const [v, setV] = useState({
    label: initial?.label ?? '',
    fullName: initial?.fullName ?? defaults.fullName,
    phone: initial?.phone ?? defaults.phone,
    line1: initial?.line1 ?? '',
    line2: initial?.line2 ?? '',
    area: initial?.area ?? '',
    city: initial?.city ?? 'Dhaka',
    postalCode: initial?.postalCode ?? '',
    isDefault: initial?.isDefault ?? false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof v, value: string | boolean) => setV((s) => ({ ...s, [k]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = addressInputSchema.safeParse({ ...v, label: v.label || undefined, line2: v.line2 || undefined, postalCode: v.postalCode || undefined });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path.join('.'), i.message])));
      return;
    }
    setBusy(true);
    const r = await onSave(parsed.data);
    setBusy(false);
    setErrors({ ...(r.fieldErrors ?? {}), ...(r.error ? { form: r.error } : {}) });
  };
  const f = (k: keyof typeof v, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}, className?: string) => (
    <Field label={label} htmlFor={`addr-${k}`} error={errors[k]} className={className}>
      <input id={`addr-${k}`} className={inputClass} value={String(v[k])} onChange={(e) => set(k, e.target.value)} aria-invalid={Boolean(errors[k])} {...extra} />
    </Field>
  );
  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
      {f('label', 'Label (optional)', { placeholder: 'Home, Office…' })}
      {f('fullName', 'Full name')}
      {f('phone', 'Phone', { inputMode: 'tel' })}
      {f('area', 'Area')}
      {f('line1', 'House, road', {}, 'sm:col-span-2')}
      {f('line2', 'Apartment, landmark (optional)', {}, 'sm:col-span-2')}
      {f('city', 'City')}
      {f('postalCode', 'Postcode (optional)', { inputMode: 'numeric' })}
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" checked={v.isDefault} onChange={(e) => set('isDefault', e.target.checked)} className="size-4 accent-[var(--forest)]" /> Use as default
      </label>
      {errors.form && <p className="text-sm text-destructive sm:col-span-2">{errors.form}</p>}
      <button type="submit" disabled={busy} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-forest text-sm text-paper sm:col-span-2">
        {busy && <Loader2 className="size-4 animate-spin" />} Save address
      </button>
    </form>
  );
}
