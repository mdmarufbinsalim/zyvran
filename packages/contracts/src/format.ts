// Display helpers shared by the storefront templates and the admin panel.
import type { Money } from './common.js';
import type { OrderStatus, PaymentStatus } from './orders.js';

const SYMBOLS: Record<string, string> = { BDT: '৳' };

/** "৳2,49,900" (lakh grouping, as used in Bangladesh). Decimals only when needed. */
export function formatMoney(money: Money | undefined | null, opts: { decimals?: boolean } = {}): string {
  if (!money) return '';
  const value = money.amount / 100;
  const fraction = opts.decimals || value % 1 !== 0 ? 2 : 0;
  const symbol = SYMBOLS[money.currency];
  if (!symbol) {
    return new Intl.NumberFormat('en', { style: 'currency', currency: money.currency, minimumFractionDigits: fraction }).format(value);
  }
  const sign = value < 0 ? '−' : '';
  const digits = new Intl.NumberFormat('en-IN', { minimumFractionDigits: fraction, maximumFractionDigits: fraction }).format(Math.abs(value));
  return `${sign}${symbol}${digits}`;
}

const TZ = 'Asia/Dhaka';

/** "8 Dec 2026" */
export function formatDate(iso: string | undefined): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ }).format(new Date(iso));
}

/** "8 Dec 2026, 4:05 pm" */
export function formatDateTime(iso: string | undefined): string {
  if (!iso) return '';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: TZ,
  }).format(new Date(iso));
}

/** "3 min ago", "2 h ago", "4 d ago", then a date. */
export function formatRelative(iso: string, now = Date.now()): string {
  const s = Math.round((now - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86_400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86_400) return `${Math.floor(s / 86_400)} d ago`;
  return formatDate(iso);
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: 'Awaiting payment',
  confirmed: 'Confirmed',
  processing: 'Packing',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  paid: 'Paid',
  failed: 'Payment failed',
  refund_pending: 'Refund due',
  refunded: 'Refunded',
};
