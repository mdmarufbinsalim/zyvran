import { z } from 'zod';
import { pageQuerySchema, type Actor, type ImageRef } from './common.js';
import type { StockLevel } from './catalog.js';

export const STOCK_MOVEMENT_REASONS = [
  'initial',
  'order_placed',
  'order_cancelled',
  'payment_expired',
  'manual_adjustment',
  'restock',
  'return',
] as const;
export type StockMovementReason = (typeof STOCK_MOVEMENT_REASONS)[number];

export interface InventoryItem {
  variantId: string;
  productId: string;
  productTitle: string;
  variantTitle: string;
  sku: string;
  image?: ImageRef;
  onHand: number;
  lowStockThreshold: number;
  stockLevel: StockLevel;
  updatedAt: string;
}

export interface StockMovement {
  id: string;
  variantId: string;
  sku: string;
  productTitle: string;
  variantTitle: string;
  delta: number;
  quantityAfter: number;
  reason: StockMovementReason;
  order?: { id: string; orderNumber: string };
  note?: string;
  actor: Actor;
  createdAt: string;
}

export const inventoryListQuerySchema = pageQuerySchema.extend({
  q: z.string().trim().optional(),
  stockLevel: z.enum(['in_stock', 'low_stock', 'out_of_stock']).optional(),
});
export type InventoryListQuery = z.infer<typeof inventoryListQuerySchema>;

export const stockMovementQuerySchema = pageQuerySchema.extend({
  variantId: z.string().optional(),
  reason: z.enum(STOCK_MOVEMENT_REASONS).optional(),
});
export type StockMovementQuery = z.infer<typeof stockMovementQuerySchema>;

export const adjustStockSchema = z.object({
  /** Positive adds stock, negative removes it. */
  delta: z
    .number()
    .int()
    .refine((d) => d !== 0, 'Change must not be zero'),
  reason: z.enum(['manual_adjustment', 'restock', 'return']),
  note: z.string().trim().min(1, 'A reason note is required').max(500),
});
export type AdjustStockRequest = z.infer<typeof adjustStockSchema>;

export const updateLowStockThresholdSchema = z.object({
  lowStockThreshold: z.number().int().min(0).max(100_000),
});
export type UpdateLowStockThresholdRequest = z.infer<typeof updateLowStockThresholdSchema>;
