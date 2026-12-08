import type { AddCartItemRequest, Cart } from '@zyvran/contracts';

/** Who the cart belongs to: a signed-in user, or a guest cart id from the cookie. */
export interface CartOwner {
  userId?: string;
  cartId?: string;
}

/** Result of a cart call. `cartId` is set when a new guest cart needs a cookie. */
export interface CartResult {
  cart: Cart;
  newGuestCartId?: string;
}

/** Shopping cart for guests and customers (SPEC.md section 6.2). Prices always come from the server. */
export abstract class CartService {
  abstract get(owner: CartOwner): Promise<CartResult>;
  abstract addItem(owner: CartOwner, input: AddCartItemRequest): Promise<CartResult>;
  /** Quantity 0 removes the item. */
  abstract updateItem(owner: CartOwner, itemId: string, quantity: number): Promise<CartResult>;
  abstract removeItem(owner: CartOwner, itemId: string): Promise<CartResult>;
  abstract clear(owner: CartOwner): Promise<void>;
  /** At sign-in: move the guest cart's items into the user's cart. */
  abstract mergeGuestCart(guestCartId: string, userId: string): Promise<void>;
}
