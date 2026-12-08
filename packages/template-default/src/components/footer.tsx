import Link from 'next/link';
import type { CategoryNode, PublicStoreSettings } from '@zyvran/contracts';
import { formatMoney } from '@zyvran/contracts';
import { Wordmark } from './header';

export function Footer({ settings, categories }: { settings: PublicStoreSettings; categories: CategoryNode[] }) {
  return (
    <footer className="grain mt-28 bg-forest-deep text-paper">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-20 md:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="display text-4xl text-balance md:text-5xl">
              Good things, <em className="text-[#9cc5a8]">delivered</em> to your door.
            </p>
            <p className="mt-5 max-w-sm text-sm text-paper/60">{settings.tagline}</p>
          </div>
          <div className="md:col-span-2 md:col-start-7">
            <p className="eyebrow text-paper/45">Shop</p>
            <ul className="mt-4 space-y-2 text-sm">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className="link-underline text-paper/85">{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2">
            <p className="eyebrow text-paper/45">Help</p>
            <ul className="mt-4 space-y-2 text-sm text-paper/85">
              <li><Link href="/track" className="link-underline">Track an order</Link></li>
              <li><Link href="/account" className="link-underline">Your account</Link></li>
              <li><Link href="/cart" className="link-underline">Your bag</Link></li>
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className="eyebrow text-paper/45">Delivery</p>
            <ul className="mt-4 space-y-2 text-sm text-paper/85">
              {settings.deliveryOptions.map((d) => (
                <li key={d.id} className="flex justify-between gap-4 border-b border-paper/10 pb-2">
                  <span>{d.name}</span>
                  <span className="tabular font-mono text-paper/60">{formatMoney(d.fee)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-20 flex flex-col justify-between gap-6 border-t border-paper/15 pt-8 md:flex-row md:items-end">
          <Wordmark name={settings.storeName} className="text-[clamp(4rem,14vw,11rem)] leading-[0.8] text-paper [&_em]:text-[#9cc5a8]" />
          <div className="eyebrow space-y-1 text-right text-[0.62rem] text-paper/45">
            {settings.supportEmail && <p>{settings.supportEmail}</p>}
            {settings.supportPhone && <p>{settings.supportPhone}</p>}
            <p>© {new Date().getFullYear()} {settings.storeName}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
