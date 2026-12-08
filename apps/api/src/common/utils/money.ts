import type { Money } from '@zyvran/contracts';

export function money(amount: number, currency: string): Money {
  return { amount, currency };
}

/** Human-readable amount for messages, e.g. "৳2,499.00". */
export function formatMoney(amount: number, currency: string, locale = 'en-BD'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount / 100);
}
