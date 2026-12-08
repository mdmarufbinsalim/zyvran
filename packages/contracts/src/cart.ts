import { z } from 'zod';
import type { CurrencyCode, ImageRef, Money } from './common.js';

export interface CartItem {
  id: string;
  productId: string;
  productSlug: string;
  variantId: string;
  title: string;
  variantTitle: string;
  options: Record<string, string>;
  sku: string;
  image?: ImageRef;
  unitPrice: Money;
  quantity: number;
  lineTotal: Money;
  /** False if the product was archived or the variant removed. */
  available: boolean;
  /** Most that can be ordered now (stock on hand). */
  maxQuantity: number;
}

export interface Cart {
  id: string;
  currency: CurrencyCode;
  items: CartItem[];
  itemCount: number;
  subtotal: Money;
  /** Problems to show the shopper, e.g. quantity reduced to stock. */
  warnings: string[];
}

export const addCartItemSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
});
export type AddCartItemRequest = z.infer<typeof addCartItemSchema>;

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(99),
});
export type UpdateCartItemRequest = z.infer<typeof updateCartItemSchema>;
