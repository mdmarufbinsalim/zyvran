import type {
  Actor,
  AdjustStockRequest,
  InventoryItem,
  InventoryListQuery,
  Paginated,
  StockMovement,
  StockMovementQuery,
} from '@zyvran/contracts';

export interface StockLine {
  variantId: string;
  quantity: number;
}

export interface StockContext {
  orderId: string;
  actor: Actor;
}

/**
 * Stock per variant with an append-only movement ledger (SPEC.md section 6.5).
 * Orders reserve stock when placed and release it once on cancel or expiry.
 */
export abstract class InventoryService {
  /** Takes stock for an order. All lines or none; throws if any is short. */
  abstract reserve(lines: StockLine[], ctx: StockContext): Promise<void>;
  /** Gives an order's stock back. */
  abstract release(lines: StockLine[], reason: 'order_cancelled' | 'payment_expired', ctx: StockContext): Promise<void>;
  abstract recordInitialStock(variantId: string, quantity: number, actor: Actor): Promise<void>;

  abstract list(query: InventoryListQuery): Promise<Paginated<InventoryItem>>;
  /** Low and out-of-stock variants of active products, lowest first. */
  abstract lowStock(limit: number): Promise<InventoryItem[]>;
  abstract movements(query: StockMovementQuery): Promise<Paginated<StockMovement>>;
  abstract adjust(variantId: string, input: AdjustStockRequest, actor: Actor): Promise<InventoryItem>;
  abstract setLowStockThreshold(variantId: string, threshold: number): Promise<InventoryItem>;
}
