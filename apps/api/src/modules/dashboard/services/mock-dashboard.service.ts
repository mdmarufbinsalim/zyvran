import { Injectable } from '@nestjs/common';
import type { AdminDashboard } from '@zyvran/contracts';
import { money } from '../../../common/utils/money.js';
import { bdDateKey, startOfDayBd } from '../../../common/utils/time.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import { InventoryService } from '../../inventory/services/inventory.service.js';
import { OrdersService } from '../../orders/services/orders.service.js';
import { DashboardService } from './dashboard.service.js';

const DAY = 86_400_000;

@Injectable()
export class MockDashboardService extends DashboardService {
  constructor(
    private readonly store: MockDataStore,
    private readonly orders: OrdersService,
    private readonly inventory: InventoryService,
  ) {
    super();
  }

  async get(): Promise<AdminDashboard> {
    // Listing first also expires stale unpaid orders, so the counts are current.
    const recent = await this.orders.adminList({ page: 1, limit: 8 });
    const c = this.store.settings.currency;
    const today = startOfDayBd(new Date()).getTime();
    // Sales: orders that were confirmed (placed and, for online, paid) and not cancelled.
    const counted = this.store.orders.filter((o) => o.status !== 'cancelled' && o.status !== 'pending_payment');
    const since = (days: number) => counted.filter((o) => new Date(o.placedAt).getTime() >= today - (days - 1) * DAY);
    const sum = (list: typeof counted) => money(list.reduce((s, o) => s + o.total, 0), c);

    const byDay = new Map<string, { total: number; orders: number }>();
    for (let i = 29; i >= 0; i--) byDay.set(bdDateKey(new Date(today - i * DAY + 12 * 3_600_000)), { total: 0, orders: 0 });
    for (const o of since(30)) {
      const entry = byDay.get(bdDateKey(new Date(o.placedAt)));
      if (entry) {
        entry.total += o.total;
        entry.orders += 1;
      }
    }

    const all = this.store.orders;
    return {
      sales: { today: sum(since(1)), last7Days: sum(since(7)), last30Days: sum(since(30)) },
      orders: {
        today: all.filter((o) => new Date(o.placedAt).getTime() >= today).length,
        pendingPayment: all.filter((o) => o.status === 'pending_payment').length,
        toFulfil: all.filter((o) => o.status === 'confirmed' || o.status === 'processing').length,
        shipped: all.filter((o) => o.status === 'shipped').length,
      },
      salesByDay: [...byDay.entries()].map(([date, v]) => ({ date, total: money(v.total, c), orders: v.orders })),
      recentOrders: recent.items,
      lowStock: await this.inventory.lowStock(8),
    };
  }
}
