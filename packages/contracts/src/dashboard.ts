import type { Money } from './common.js';
import type { InventoryItem } from './inventory.js';
import type { OrderSummary } from './orders.js';

export interface AdminDashboard {
  sales: { today: Money; last7Days: Money; last30Days: Money };
  orders: {
    today: number;
    pendingPayment: number;
    /** Confirmed or processing: waiting to be shipped. */
    toFulfil: number;
    shipped: number;
  };
  /** Last 30 days, oldest first. Cancelled orders excluded. */
  salesByDay: { date: string; total: Money; orders: number }[];
  recentOrders: OrderSummary[];
  lowStock: InventoryItem[];
}
