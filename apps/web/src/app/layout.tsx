import type { Metadata } from 'next';
import { Fraunces, Geist, Geist_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { Toaster } from '@zyvran/ui/components/sonner';
import { TooltipProvider } from '@zyvran/ui/components/tooltip';
import { StoreProvider } from '@/components/store-provider';
import './globals.css';

const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', axes: ['SOFT', 'WONK', 'opsz'], display: 'swap' });
const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Zyvran — Good things, delivered across Bangladesh', template: '%s · Zyvran' },
  description: 'Phones, fashion, home and groceries. Cash on delivery across Bangladesh.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${geist.variable} ${geistMono.variable}`}>
      <body>
        <StoreProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </StoreProvider>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
