import Link from 'next/link';
import { formatDate, formatMoney } from '@zyvran/contracts';
import type { OrderHistoryViewProps } from '@zyvran/template-contract';
import { OrderStatusBadge } from '../components/status-badge';
import { LoadingView } from './message-view';

export function OrderHistoryView({ orders, loading }: OrderHistoryViewProps) {
  if (loading && !orders) return <LoadingView />;
  return (
    <div className="mx-auto max-w-[1100px] px-5 pt-10 md:px-10 md:pt-14">
      <Link href="/account" className="eyebrow text-muted-foreground hover:text-foreground">← Account</Link>
      <div className="mt-4 flex items-end justify-between border-b border-foreground/15 pb-6">
        <h1 className="caps-wide text-[clamp(2.6rem,7vw,5rem)]">Orders</h1>
        <p className="eyebrow tabular text-muted-foreground">{orders?.total ?? 0} total</p>
      </div>
      {!orders || orders.items.length === 0 ? (
        <p className="py-20 text-center text-muted-foreground">You have not placed any orders yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {orders.items.map((o) => (
            <li key={o.id}>
              <Link href={`/account/orders/${o.orderNumber}`} className="grid grid-cols-2 items-center gap-4 py-6 hover:bg-accent/40 sm:grid-cols-[10rem_1fr_10rem_8rem] sm:px-3">
                <span className="tabular font-mono">{o.orderNumber}</span>
                <span className="text-right text-sm text-muted-foreground sm:text-left">
                  {formatDate(o.placedAt)} · {o.itemCount} items · {o.paymentMethod.displayName}
                </span>
                <OrderStatusBadge status={o.status} className="justify-self-start" />
                <span className="tabular text-right font-mono">{formatMoney(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
