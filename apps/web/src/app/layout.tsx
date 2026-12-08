import type { Metadata } from 'next';
import { Archivo, Geist_Mono, Instrument_Serif } from 'next/font/google';
import type { ReactNode } from 'react';
import { Toaster } from '@zyvran/ui/components/sonner';
import { TooltipProvider } from '@zyvran/ui/components/tooltip';
import { StoreProvider } from '@/components/store-provider';
import './globals.css';

// Display: a sharp editorial serif. Sans: a grotesk with a width axis, used wide for caps.
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const sans = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Zyvran — Clothing, shoes & accessories', template: '%s · Zyvran' },
  description: 'Dresses, shirts, sneakers, bags and accessories. Cash on delivery across Bangladesh.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <StoreProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </StoreProvider>
        <Toaster position="bottom-center" />
      </body>
    </html>
  );
}
