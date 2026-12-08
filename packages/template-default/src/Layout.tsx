import type { LayoutProps } from '@zyvran/template-contract';

export function Layout({ store, children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <span className="text-lg font-semibold tracking-tight">{store.name}</span>
          <nav className="text-sm text-muted-foreground">Shop · Cart · Account</nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">{children}</main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} {store.name}
      </footer>
    </div>
  );
}
