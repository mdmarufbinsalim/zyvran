'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import type { CategoryNode, PublicStoreSettings, SessionUser } from '@zyvran/contracts';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@zyvran/ui/components/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@zyvran/ui/components/sheet';
import { cn } from '@zyvran/ui/lib/utils';

export function Wordmark({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('caps-wide inline-flex items-start text-[1.45rem] leading-none', className)}>
      {name}
      <span className="ml-[0.12em] mt-[0.08em] size-[0.28em] rounded-full bg-lime ring-1 ring-forest/20" aria-hidden />
    </span>
  );
}

export function Header({
  settings,
  categories,
  cartCount,
  user,
  onSignOut,
}: {
  settings: PublicStoreSettings;
  categories: CategoryNode[];
  cartCount: number;
  user: SessionUser | null;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => {
    setOpenMenu(null);
    setSearching(false);
  }, [pathname]);

  const open = (id: string | null) => {
    clearTimeout(closeTimer.current);
    setOpenMenu(id);
  };
  const scheduleClose = () => {
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  };
  const active = categories.find((c) => c.id === openMenu);
  const fastest = [...settings.deliveryOptions].sort((a, b) => a.fee.amount - b.fee.amount)[0];

  return (
    <>
      {/* Announcement strip, from real settings. */}
      <div className="bg-forest-deep text-paper/85">
        <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between px-5 md:px-10">
          <p className="eyebrow truncate text-[0.62rem]">
            Cash on delivery across Bangladesh
            {fastest?.estimatedDays && <span className="hidden sm:inline"> · {fastest.name} in {fastest.estimatedDays}</span>}
          </p>
          <div className="eyebrow hidden gap-6 text-[0.62rem] md:flex">
            <Link href="/track" className="link-underline">Track an order</Link>
            {settings.supportPhone && <a href={`tel:${settings.supportPhone}`} className="link-underline">{settings.supportPhone}</a>}
          </div>
        </div>
      </div>

      <header
        className={cn('sticky top-0 z-40 border-b transition-[background,border-color] duration-300', scrolled || openMenu ? 'border-border bg-background/95 backdrop-blur' : 'border-transparent bg-background')}
        onMouseLeave={scheduleClose}
      >
        <div className="mx-auto flex h-[4.25rem] max-w-[1440px] items-center gap-2 px-5 md:px-10">
          <MobileMenu categories={categories} user={user} storeName={settings.storeName} />
          <Link href="/" aria-label={`${settings.storeName} home`} onMouseEnter={() => open(null)} className="mr-6 shrink-0 lg:mr-10">
            <Wordmark name={settings.storeName} />
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex">
            <Link
              href="/search?sort=newest"
              onMouseEnter={() => open(null)}
              className="eyebrow flex items-center gap-1.5 rounded-full px-3.5 py-2.5 text-[0.7rem] text-forest transition-colors hover:bg-lime/40"
            >
              <span className="size-1.5 rounded-full bg-lime ring-2 ring-forest/30" /> New in
            </Link>
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                onMouseEnter={() => open(c.id)}
                className={cn('eyebrow rounded-full px-3.5 py-2.5 text-[0.7rem] transition-colors', openMenu === c.id ? 'bg-foreground text-background' : 'hover:bg-accent')}
              >
                {c.name}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1" onMouseEnter={() => open(null)}>
            <button type="button" onClick={() => setSearching((s) => !s)} className="flex size-10 items-center justify-center rounded-full hover:bg-accent" aria-label="Search">
              {searching ? <X className="size-[1.15rem]" strokeWidth={1.5} /> : <Search className="size-[1.15rem]" strokeWidth={1.5} />}
            </button>
            <AccountMenu user={user} onSignOut={onSignOut} />
            <Link href="/cart" className="relative flex h-10 items-center gap-2 rounded-full pl-2.5 pr-3 hover:bg-accent" aria-label={`Bag, ${cartCount} items`}>
              <ShoppingBag className="size-[1.15rem]" strokeWidth={1.5} />
              <span className={cn('tabular flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-mono text-[0.7rem] transition-colors', cartCount ? 'bg-forest text-paper' : 'bg-accent text-muted-foreground')}>
                {cartCount}
              </span>
            </Link>
          </div>
        </div>

        {searching && <SearchBar onDone={() => setSearching(false)} />}

        {/* Mega menu: the open top-level category's subtree. */}
        {active && active.children.length > 0 && (
          <div className="absolute inset-x-0 top-full border-b border-border bg-background shadow-[0_24px_40px_-24px_rgba(27,26,23,0.25)]" onMouseEnter={() => open(active.id)}>
            <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-8 px-10 py-10">
              <div className="col-span-3 border-r border-border pr-8">
                <p className="eyebrow text-muted-foreground">{active.productCount} products</p>
                <p className="display mt-3 text-5xl">{active.name}</p>
                {active.description && <p className="mt-3 text-sm text-muted-foreground">{active.description}</p>}
                <Link href={`/category/${active.slug}`} className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-forest">
                  Shop all <ArrowRight className="size-4" />
                </Link>
              </div>
              <div className="col-span-9 grid grid-cols-3 gap-x-8 gap-y-8">
                {active.children.map((child) => (
                  <div key={child.id}>
                    <Link href={`/category/${child.slug}`} className="text-[0.95rem] font-semibold hover:text-forest">
                      {child.name}
                    </Link>
                    <ul className="mt-2.5 space-y-1.5">
                      {child.children.map((g) => (
                        <li key={g.id}>
                          <Link href={`/category/${g.slug}`} className="text-sm text-muted-foreground hover:text-foreground">
                            {g.name}
                          </Link>
                          {g.children.length > 0 && (
                            <ul className="mt-1 space-y-1 border-l border-border pl-3">
                              {g.children.map((gg) => (
                                <li key={gg.id}>
                                  <Link href={`/category/${gg.slug}`} className="text-[0.8rem] text-muted-foreground hover:text-foreground">
                                    {gg.name}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                      {child.children.length === 0 && <li className="text-sm text-muted-foreground">{child.productCount} products</li>}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

function SearchBar({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState('');
  return (
    <div className="border-t border-border bg-background">
      <form
        className="mx-auto flex max-w-[1440px] items-center gap-4 px-5 py-5 md:px-10"
        onSubmit={(e) => {
          e.preventDefault();
          if (!q.trim()) return;
          router.push(`/search?q=${encodeURIComponent(q.trim())}`);
          onDone();
        }}
      >
        <Search className="size-5 text-muted-foreground" strokeWidth={1.5} />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search for saree, earbuds, tea…"
          className="display h-12 flex-1 bg-transparent text-2xl outline-none placeholder:text-muted-foreground/50 md:text-3xl"
          onKeyDown={(e) => e.key === 'Escape' && onDone()}
        />
        <span className="eyebrow hidden text-muted-foreground sm:block">Enter ↵</span>
      </form>
    </div>
  );
}

function AccountMenu({ user, onSignOut }: { user: SessionUser | null; onSignOut: () => void }) {
  if (!user) {
    return (
      <Link href="/sign-in" className="flex size-10 items-center justify-center rounded-full hover:bg-accent" aria-label="Sign in">
        <User className="size-[1.15rem]" strokeWidth={1.5} />
      </Link>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex size-10 items-center justify-center rounded-full outline-none hover:bg-accent" aria-label="Account">
        <span className="flex size-7 items-center justify-center rounded-full bg-forest font-display text-sm text-paper">{user.name.slice(0, 1)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <p className="font-medium">{user.name}</p>
          <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account">Account</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/account/orders">Orders</Link>
        </DropdownMenuItem>
        {user.role !== 'customer' && (
          <DropdownMenuItem asChild>
            <Link href="/admin">Admin panel</Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onSignOut}>Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MobileMenu({ categories, user, storeName }: { categories: CategoryNode[]; user: SessionUser | null; storeName: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className="flex size-10 items-center justify-center rounded-full hover:bg-accent lg:hidden" aria-label="Menu">
        <Menu className="size-5" strokeWidth={1.5} />
      </SheetTrigger>
      <SheetContent side="left" className="w-[88vw] max-w-sm overflow-y-auto bg-background p-0">
        <SheetTitle className="border-b border-border px-6 py-5">
          <Wordmark name={storeName} />
        </SheetTitle>
        <nav className="px-6 py-4">
          {categories.map((c, i) => (
            <details key={c.id} className="group border-b border-border py-3" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between">
                <span className="caps-wide text-2xl">{c.name}</span>
                <span className="eyebrow text-muted-foreground group-open:hidden">+</span>
                <span className="eyebrow hidden text-muted-foreground group-open:inline">−</span>
              </summary>
              <ul className="mt-3 space-y-2 pl-1">
                <li>
                  <Link href={`/category/${c.slug}`} className="text-sm font-medium text-forest">All {c.name}</Link>
                </li>
                {c.children.map((child) => (
                  <li key={child.id}>
                    <Link href={`/category/${child.slug}`} className="text-sm text-muted-foreground">{child.name}</Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
          <div className="mt-6 space-y-3 text-sm">
            <Link href={user ? '/account' : '/sign-in'} className="block">{user ? 'Your account' : 'Sign in'}</Link>
            <Link href="/track" className="block">Track an order</Link>
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
