import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import type { CheckoutOptions, CheckoutQuote, CheckoutRequest, CheckoutResponse, ContactMethod, SessionUser } from '@zyvran/contracts';
import { actorFromUser } from '../../../common/auth/request.js';
import { money } from '../../../common/utils/money.js';
import { CartService, type CartOwner } from '../../cart/services/cart.service.js';
import { OrdersService } from '../../orders/services/orders.service.js';
import { PaymentsService } from '../../payments/services/payments.service.js';
import { SettingsService } from '../../settings/services/settings.service.js';
import { UsersService } from '../../users/services/users.service.js';
import { CheckoutService } from './checkout.service.js';

@Injectable()
export class MockCheckoutService extends CheckoutService {
  constructor(
    private readonly settings: SettingsService,
    private readonly cart: CartService,
    private readonly orders: OrdersService,
    private readonly payments: PaymentsService,
    private readonly users: UsersService,
  ) {
    super();
  }

  async options(user?: SessionUser): Promise<CheckoutOptions> {
    const s = await this.settings.getPublic();
    const paymentMethods = await this.payments.listMethods();
    const isGuest = !user;
    let unavailableReason: string | undefined;
    if (paymentMethods.length === 0) unavailableReason = 'Checkout is unavailable right now. Please try again later.';
    else if (isGuest && !s.guestCheckout.enabled) unavailableReason = 'Sign in to place an order.';
    return {
      available: !unavailableReason,
      unavailableReason,
      isGuest,
      guestCheckoutEnabled: s.guestCheckout.enabled,
      contactMethods: s.guestCheckout.contactMethods,
      deliveryOptions: s.deliveryOptions,
      paymentMethods,
    };
  }

  async quote(owner: CartOwner, deliveryOptionId: string): Promise<CheckoutQuote> {
    const { cart } = await this.cart.get(owner);
    const s = await this.settings.getPublic();
    const delivery = s.deliveryOptions.find((d) => d.id === deliveryOptionId);
    if (!delivery) throw new BadRequestException('Choose an available delivery option');
    const fee = cart.itemCount > 0 ? delivery.fee.amount : 0;
    return {
      itemCount: cart.itemCount,
      warnings: cart.warnings,
      subtotal: cart.subtotal,
      deliveryFee: money(fee, cart.currency),
      tax: money(0, cart.currency),
      total: money(cart.subtotal.amount + fee, cart.currency),
    };
  }

  async placeOrder(owner: CartOwner, user: SessionUser | undefined, input: CheckoutRequest, idempotencyKey?: string): Promise<CheckoutResponse> {
    // A retried request (double click, network retry) returns the first order instead of a second one.
    if (idempotencyKey) {
      const existing = await this.orders.findByIdempotencyKey(idempotencyKey);
      if (existing) return { order: existing.order, payment: { type: 'none' }, trackingToken: user ? undefined : existing.trackingToken };
    }

    const options = await this.options(user);
    if (!options.available) throw new ForbiddenException(options.unavailableReason);
    const method = await this.payments.resolveMethod(input.paymentMethod);

    const { cart } = await this.cart.get(owner);
    if (cart.items.length === 0) throw new BadRequestException('Your cart is empty');
    if (cart.items.some((i) => !i.available || i.quantity > i.maxQuantity)) {
      throw new ConflictException({ message: 'Some items in your cart changed. Review your cart and try again', details: cart.warnings });
    }

    const { contact, notifyChannels } = this.contact(user, input, options.contactMethods);
    const created = await this.orders.createOrder({
      userId: user?.id,
      customerName: user?.name ?? input.shippingAddress.fullName,
      contact,
      notifyChannels,
      lines: cart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
      shippingAddress: input.shippingAddress,
      deliveryOptionId: input.deliveryOptionId,
      paymentMethod: method,
      customerNote: input.customerNote,
      idempotencyKey,
      actor: user ? actorFromUser(user) : { type: 'customer', name: input.shippingAddress.fullName },
    });

    await this.cart.clear(owner);
    if (user && input.saveAddress) {
      await this.users.createAddress(user.id, { ...input.shippingAddress, label: 'Saved at checkout' }).catch(() => undefined);
    }
    const payment = await this.payments.startPayment(created.order);
    return { order: created.order, payment, trackingToken: user ? undefined : created.trackingToken };
  }

  /** Who to contact, and on which channels (SPEC.md sections 6.3 and 6.8). */
  private contact(user: SessionUser | undefined, input: CheckoutRequest, allowed: ContactMethod[]) {
    if (user) {
      const phone = input.contact?.phone ?? user.phone;
      const sms = Boolean(user.phone && user.phoneVerified && phone === user.phone);
      return { contact: { email: user.email, phone }, notifyChannels: ['email', ...(sms ? ['sms'] : [])] as ContactMethod[] };
    }
    const c = input.contact;
    if (!c || (!c.email && !c.phone)) throw new BadRequestException('Give an email or a phone number so we can send order updates');
    if (c.email && !allowed.includes('email')) throw new BadRequestException('Email is not accepted for guest orders. Use a phone number');
    if (c.phone && !allowed.includes('sms')) throw new BadRequestException('Phone numbers are not accepted for guest orders. Use an email');
    const notifyChannels: ContactMethod[] = [...(c.email ? (['email'] as const) : []), ...(c.phone ? (['sms'] as const) : [])];
    return { contact: { email: c.email, phone: c.phone }, notifyChannels };
  }
}
