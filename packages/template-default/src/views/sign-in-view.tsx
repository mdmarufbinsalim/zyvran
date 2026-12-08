import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { SignInViewProps } from '@zyvran/template-contract';
import { ProductArt } from '../components/product-art';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
      <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7H2.1a11 11 0 0 0 0 9.9l3.7-2.8Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
    </svg>
  );
}

export function SignInView({ settings, googleHref, demoAccounts }: SignInViewProps) {
  return (
    <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 py-12 md:px-10 md:py-20 lg:grid-cols-12">
      <div className="hidden lg:col-span-6 lg:block">
        <div className="grid grid-cols-2 gap-4">
          {['shirt', 'coffee', 'headphones', 'sparkles'].map((icon, i) => (
            <ProductArt key={icon} image={{ key: `mock/${icon}/signin-${i}`, url: '' }} className={`aspect-[4/5] rounded-[2px] ${i % 2 ? 'mt-12' : ''}`} label={settings.storeName} />
          ))}
        </div>
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        <p className="eyebrow text-muted-foreground">Welcome</p>
        <h1 className="display mt-4 text-[clamp(3rem,6vw,5rem)]">
          Sign in to <em className="text-forest">{settings.storeName}</em>
        </h1>
        <p className="mt-5 text-lg text-foreground/70">Track orders, save addresses and check out faster.</p>

        {settings.signInMethods.includes('google') && (
          <a href={googleHref} className="mt-10 flex h-14 items-center justify-center gap-3 rounded-full border border-foreground/20 bg-card text-[0.95rem] font-medium transition-colors hover:border-foreground">
            <GoogleMark /> Continue with Google
          </a>
        )}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          No account? One is created the first time you sign in. Or{' '}
          <Link href="/" className="underline underline-offset-2">continue as a guest</Link>.
        </p>

        {demoAccounts.length > 0 && (
          <div className="mt-12 rounded-[2px] border border-dashed border-foreground/25 p-5">
            <p className="eyebrow text-muted-foreground">Staging · demo accounts</p>
            <ul className="mt-3 divide-y divide-border">
              {demoAccounts.map((a) => (
                <li key={a.label}>
                  <a href={a.href} className="group flex items-center justify-between gap-4 py-3">
                    <span>
                      <span className="block font-medium">{a.label}</span>
                      <span className="block text-xs text-muted-foreground">{a.description}</span>
                    </span>
                    <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
