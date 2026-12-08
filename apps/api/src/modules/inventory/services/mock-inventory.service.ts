import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type {
  Actor,
  AdjustStockRequest,
  InventoryItem,
  InventoryListQuery,
  Paginated,
  StockMovement,
  StockMovementQuery,
  StockMovementReason,
} from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { paginate } from '../../../common/utils/pagination.js';
import { includesText } from '../../../common/utils/text.js';
import { nowIso } from '../../../common/utils/time.js';
import { productImage, stockLevel, variantTitle } from '../../../mock/helpers/catalog.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { StockMovementRecord, VariantRecord } from '../../../mock/mock-data.types.js';
import { InventoryService, type StockContext, type StockLine } from './inventory.service.js';

@Injectable()
export class MockInventoryService extends InventoryService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  async reserve(lines: StockLine[], ctx: StockContext): Promise<void> {
    // Check every line first so nothing is taken unless all are available.
    // (The real version does this in one transaction with row locks.)
    const short = lines
      .map((l) => ({ line: l, variant: this.variant(l.variantId) }))
      .filter(({ line, variant }) => variant.onHand < line.quantity)
      .map(({ line, variant }) => `${this.label(variant)}: ${variant.onHand} left, ${line.quantity} requested`);
    if (short.length) throw new ConflictException({ message: 'Some items are no longer in stock', details: short });
    for (const l of lines) this.move(this.variant(l.variantId), -l.quantity, 'order_placed', { orderId: ctx.orderId, actor: ctx.actor });
  }

  async release(lines: StockLine[], reason: 'order_cancelled' | 'payment_expired', ctx: StockContext): Promise<void> {
    for (const l of lines) {
      const variant = this.store.variants.find((v) => v.id === l.variantId);
      // A variant deleted since the order was placed has no stock to return to.
      if (variant) this.move(variant, l.quantity, reason, { orderId: ctx.orderId, actor: ctx.actor });
    }
  }

  async recordInitialStock(variantId: string, quantity: number, actor: Actor): Promise<void> {
    const variant = this.variant(variantId);
    variant.onHand = 0;
    this.move(variant, quantity, 'initial', { actor, note: 'Opening stock' });
  }

  async list(q: InventoryListQuery): Promise<Paginated<InventoryItem>> {
    const items = this.store.variants
      .filter((v) => this.product(v)?.status !== 'archived')
      .map((v) => this.toItem(v))
      .filter((i) => !q.stockLevel || i.stockLevel === q.stockLevel)
      .filter((i) => !q.q || includesText([i.productTitle, i.variantTitle, i.sku], q.q))
      .sort((a, b) => a.productTitle.localeCompare(b.productTitle) || a.variantTitle.localeCompare(b.variantTitle));
    return paginate(items, q);
  }

  async lowStock(limit: number): Promise<InventoryItem[]> {
    return this.store.variants
      .filter((v) => this.product(v)?.status === 'active' && v.onHand <= v.lowStockThreshold)
      .sort((a, b) => a.onHand - b.onHand)
      .slice(0, limit)
      .map((v) => this.toItem(v));
  }

  async movements(q: StockMovementQuery): Promise<Paginated<StockMovement>> {
    const items = this.store.stockMovements
      .filter((m) => (!q.variantId || m.variantId === q.variantId) && (!q.reason || m.reason === q.reason))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => this.toMovement(m));
    return paginate(items, q);
  }

  async adjust(variantId: string, input: AdjustStockRequest, actor: Actor): Promise<InventoryItem> {
    const variant = this.variant(variantId);
    if (variant.onHand + input.delta < 0) {
      throw new BadRequestException(`Only ${variant.onHand} in stock; cannot remove ${-input.delta}`);
    }
    this.move(variant, input.delta, input.reason, { actor, note: input.note });
    return this.toItem(variant);
  }

  async setLowStockThreshold(variantId: string, threshold: number): Promise<InventoryItem> {
    const variant = this.variant(variantId);
    variant.lowStockThreshold = threshold;
    variant.updatedAt = nowIso();
    return this.toItem(variant);
  }

  /* ---------- Helpers ---------- */

  private move(
    variant: VariantRecord,
    delta: number,
    reason: StockMovementReason,
    extra: { orderId?: string; note?: string; actor: Actor },
  ) {
    variant.onHand += delta;
    variant.updatedAt = nowIso();
    this.store.stockMovements.push({
      id: newId('stk'),
      variantId: variant.id,
      delta,
      quantityAfter: variant.onHand,
      reason,
      ...extra,
      createdAt: variant.updatedAt,
    });
  }

  private variant(id: string): VariantRecord {
    const v = this.store.variants.find((x) => x.id === id);
    if (!v) throw new NotFoundException('Product variant not found');
    return v;
  }

  private product(v: VariantRecord) {
    return this.store.products.find((p) => p.id === v.productId);
  }

  private label(v: VariantRecord): string {
    const title = variantTitle(v);
    return `${this.product(v)?.title ?? v.sku}${title ? ` (${title})` : ''}`;
  }

  private toItem(v: VariantRecord): InventoryItem {
    const product = this.product(v);
    return {
      variantId: v.id,
      productId: v.productId,
      productTitle: product?.title ?? 'Unknown product',
      variantTitle: variantTitle(v),
      sku: v.sku,
      image: product ? productImage(product) : undefined,
      onHand: v.onHand,
      lowStockThreshold: v.lowStockThreshold,
      stockLevel: stockLevel(v.onHand, v.lowStockThreshold),
      updatedAt: v.updatedAt,
    };
  }

  private toMovement(m: StockMovementRecord): StockMovement {
    const variant = this.store.variants.find((v) => v.id === m.variantId);
    const product = variant ? this.product(variant) : undefined;
    const order = m.orderId ? this.store.orders.find((o) => o.id === m.orderId) : undefined;
    return {
      id: m.id,
      variantId: m.variantId,
      sku: variant?.sku ?? '—',
      productTitle: product?.title ?? 'Deleted product',
      variantTitle: variant ? variantTitle(variant) : '',
      delta: m.delta,
      quantityAfter: m.quantityAfter,
      reason: m.reason,
      order: order ? { id: order.id, orderNumber: order.orderNumber } : undefined,
      note: m.note,
      actor: m.actor,
      createdAt: m.createdAt,
    };
  }
}
