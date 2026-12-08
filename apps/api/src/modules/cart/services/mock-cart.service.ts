import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { AddCartItemRequest, Cart, CartItem } from '@zyvran/contracts';
import { newId } from '../../../common/utils/ids.js';
import { money } from '../../../common/utils/money.js';
import { nowIso } from '../../../common/utils/time.js';
import { productImage, variantTitle } from '../../../mock/helpers/catalog.js';
import { MockDataStore } from '../../../mock/mock-data.store.js';
import type { CartRecord } from '../../../mock/mock-data.types.js';
import { CartService, type CartOwner, type CartResult } from './cart.service.js';

const MAX_QUANTITY = 99;

@Injectable()
export class MockCartService extends CartService {
  constructor(private readonly store: MockDataStore) {
    super();
  }

  async get(owner: CartOwner): Promise<CartResult> {
    const record = this.find(owner);
    return { cart: record ? this.toCart(record) : this.emptyCart() };
  }

  async addItem(owner: CartOwner, input: AddCartItemRequest): Promise<CartResult> {
    const { record, created } = this.findOrCreate(owner);
    const variant = this.store.variants.find((v) => v.id === input.variantId);
    const product = variant && this.store.products.find((p) => p.id === variant.productId);
    if (!variant || product?.status !== 'active') throw new NotFoundException('This product is not available');

    const existing = record.items.find((i) => i.variantId === variant.id);
    const wanted = (existing?.quantity ?? 0) + input.quantity;
    if (variant.onHand <= 0) throw new ConflictException('This item is out of stock');
    if (wanted > variant.onHand) {
      throw new ConflictException(`Only ${variant.onHand} in stock${existing ? `, and ${existing.quantity} already in your cart` : ''}`);
    }
    if (wanted > MAX_QUANTITY) throw new BadRequestException(`You can order up to ${MAX_QUANTITY} of one item`);

    if (existing) existing.quantity = wanted;
    else record.items.push({ id: newId('cit'), variantId: variant.id, quantity: input.quantity, addedAt: nowIso() });
    record.updatedAt = nowIso();
    return { cart: this.toCart(record), newGuestCartId: created && !owner.userId ? record.id : undefined };
  }

  async updateItem(owner: CartOwner, itemId: string, quantity: number): Promise<CartResult> {
    const record = this.find(owner);
    const item = record?.items.find((i) => i.id === itemId);
    if (!record || !item) throw new NotFoundException('Item not in cart');
    if (quantity === 0) return this.removeItem(owner, itemId);
    const variant = this.store.variants.find((v) => v.id === item.variantId);
    if (variant && quantity > variant.onHand) throw new ConflictException(`Only ${variant.onHand} in stock`);
    item.quantity = quantity;
    record.updatedAt = nowIso();
    return { cart: this.toCart(record) };
  }

  async removeItem(owner: CartOwner, itemId: string): Promise<CartResult> {
    const record = this.find(owner);
    if (!record) return { cart: this.emptyCart() };
    record.items = record.items.filter((i) => i.id !== itemId);
    record.updatedAt = nowIso();
    return { cart: this.toCart(record) };
  }

  async clear(owner: CartOwner): Promise<void> {
    const record = this.find(owner);
    if (record) record.items = [];
  }

  async mergeGuestCart(guestCartId: string, userId: string): Promise<void> {
    const guest = this.store.carts.find((c) => c.id === guestCartId && !c.userId);
    if (!guest || guest.items.length === 0) return;
    const { record } = this.findOrCreate({ userId });
    for (const item of guest.items) {
      const existing = record.items.find((i) => i.variantId === item.variantId);
      if (existing) existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + item.quantity);
      else record.items.push({ ...item, id: newId('cit') });
    }
    record.updatedAt = nowIso();
    this.store.carts = this.store.carts.filter((c) => c !== guest);
  }

  /* ---------- Helpers ---------- */

  private find(owner: CartOwner): CartRecord | undefined {
    if (owner.userId) return this.store.carts.find((c) => c.userId === owner.userId);
    return owner.cartId ? this.store.carts.find((c) => c.id === owner.cartId && !c.userId) : undefined;
  }

  private findOrCreate(owner: CartOwner): { record: CartRecord; created: boolean } {
    const found = this.find(owner);
    if (found) return { record: found, created: false };
    const now = nowIso();
    const record: CartRecord = { id: newId('cart'), userId: owner.userId, items: [], createdAt: now, updatedAt: now };
    this.store.carts.push(record);
    return { record, created: true };
  }

  private emptyCart(): Cart {
    const c = this.store.settings.currency;
    return { id: '', currency: c, items: [], itemCount: 0, subtotal: money(0, c), warnings: [] };
  }

  private toCart(record: CartRecord): Cart {
    const c = this.store.settings.currency;
    const warnings: string[] = [];
    const items: CartItem[] = [];
    for (const item of record.items) {
      const variant = this.store.variants.find((v) => v.id === item.variantId);
      const product = variant && this.store.products.find((p) => p.id === variant.productId);
      if (!variant || !product) {
        warnings.push('An item in your cart is no longer sold and was removed.');
        continue;
      }
      const available = product.status === 'active' && variant.onHand > 0;
      const title = variantTitle(variant);
      if (product.status !== 'active') warnings.push(`${product.title} is no longer available.`);
      else if (variant.onHand <= 0) warnings.push(`${product.title}${title ? ` (${title})` : ''} is out of stock.`);
      else if (item.quantity > variant.onHand) warnings.push(`Only ${variant.onHand} of ${product.title} left. Reduce the quantity to check out.`);
      items.push({
        id: item.id,
        productId: product.id,
        productSlug: product.slug,
        variantId: variant.id,
        title: product.title,
        variantTitle: title,
        options: variant.options,
        sku: variant.sku,
        image: productImage(product),
        unitPrice: money(variant.price, c),
        quantity: item.quantity,
        lineTotal: money(variant.price * item.quantity, c),
        available,
        maxQuantity: Math.min(MAX_QUANTITY, Math.max(0, variant.onHand)),
      });
    }
    // Drop records for variants that no longer exist.
    record.items = record.items.filter((i) => items.some((x) => x.id === i.id));
    const countable = items.filter((i) => i.available);
    return {
      id: record.id,
      currency: c,
      items,
      itemCount: countable.reduce((n, i) => n + i.quantity, 0),
      subtotal: money(
        countable.reduce((s, i) => s + i.lineTotal.amount, 0),
        c,
      ),
      warnings,
    };
  }
}
