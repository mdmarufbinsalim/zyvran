import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, type OrderStatus, type PaymentStatus } from '@zyvran/contracts';
import { cn } from '@zyvran/ui/lib/utils';

const ORDER_TONES: Record<OrderStatus, string> = {
  pending_payment: 'bg-gold/15 text-[#7a5a14] border-gold/40',
  confirmed: 'bg-forest/8 text-forest border-forest/25',
  processing: 'bg-forest/8 text-forest border-forest/25',
  shipped: 'bg-[#3d5566]/10 text-[#2f4757] border-[#3d5566]/30',
  delivered: 'bg-forest text-paper border-forest',
  cancelled: 'bg-ink/5 text-muted-foreground border-border line-through decoration-1',
  returned: 'bg-ink/5 text-muted-foreground border-border',
};

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span className={cn('eyebrow inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.62rem]', ORDER_TONES[status], className)}>
      <span className={cn('size-1.5 rounded-full bg-current', status === 'pending_payment' && 'animate-pulse')} />
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}

export function PaymentStatusText({ status }: { status: PaymentStatus }) {
  const tone = status === 'paid' ? 'text-forest' : status === 'failed' || status === 'refund_pending' ? 'text-sale' : 'text-muted-foreground';
  return <span className={cn('font-medium', tone)}>{PAYMENT_STATUS_LABELS[status]}</span>;
}
