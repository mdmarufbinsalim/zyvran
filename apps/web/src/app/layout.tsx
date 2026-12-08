import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StoreProvider } from '@/components/store-provider';
import './globals.css';

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_STORE_NAME ?? 'Zyvran',
  description: 'Online store',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
