import type { LayoutProps } from '@zyvran/template-contract';
import { Footer } from '../components/footer';
import { Header } from '../components/header';

export function Layout({ settings, categories, cartCount, user, onSignOut, children }: LayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header settings={settings} categories={categories} cartCount={cartCount} user={user} onSignOut={onSignOut} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} />
    </div>
  );
}
