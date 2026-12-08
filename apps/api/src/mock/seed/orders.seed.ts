import type { OrderEvent, OrderStatus, PaymentStatus, ShippingAddress } from '@zyvran/contracts';
import type { MockDataStore } from '../mock-data.store.js';
import type { OrderItemRecord, OrderRecord } from '../mock-data.types.js';
import { productImage, variantTitle } from '../helpers/catalog.js';
import type { Random } from './random.js';
import { DEMO_USER_IDS } from './users.seed.js';

const PLACES: [string, string, string][] = [
  ['Dhanmondi', 'Dhaka', '1205'],
  ['Mirpur 10', 'Dhaka', '1216'],
  ['Uttara Sector 7', 'Dhaka', '1230'],
  ['Bashundhara R/A', 'Dhaka', '1229'],
  ['Agrabad', 'Chattogram', '4100'],
  ['Zindabazar', 'Sylhet', '3100'],
  ['Shaheb Bazar', 'Rajshahi', '6100'],
  ['Sonadanga', 'Khulna', '9100'],
];
const GUESTS: [string, string | undefined, string | undefined][] = [
  ['Shuvo Das', undefined, '+8801718000011'],
  ['Laila Begum', 'laila@example.test', undefined],
  ['Rakib Hossain', 'rakib@example.test', '+8801819000013'],
  ['Moushumi Islam', undefined, '+8801920000014'],
  ['Kamal Uddin', 'kamal@example.test', undefined],
];
const COURIERS = ['Pathao Courier', 'Steadfast', 'RedX', 'Sundarban Courier'];
const NOTES = [undefined, undefined, 'Please call before delivery.', 'Gift wrap if possible.', undefined];

const HOUR = 3_600_000;

function event(
  order: { id: string },
  n: number,
  at: number,
  e: Omit<OrderEvent, 'id' | 'createdAt' | 'internal'> & { internal?: boolean },
): OrderEvent {
  return { id: `evt_${order.id}_${n}`, internal: false, ...e, createdAt: new Date(at).toISOString() };
}

export function seedOrders(store: MockDataStore, random: Random) {
  const now = Date.now();
  const customers = store.users.filter((u) => u.role === 'customer' && u.status === 'active');
  const sellable = store.variants.filter((v) => {
    const p = store.products.find((p) => p.id === v.productId);
    return p?.status === 'active' && v.onHand > 2;
  });

  const plan: { ageHours: number; customerId?: string; status?: OrderStatus }[] = [
    { ageHours: 24 * 26, customerId: DEMO_USER_IDS.customer, status: 'delivered' },
    { ageHours: 24 * 9, customerId: DEMO_USER_IDS.customer, status: 'delivered' },
    { ageHours: 50, customerId: DEMO_USER_IDS.customer, status: 'shipped' },
    { ageHours: 3, customerId: DEMO_USER_IDS.customer, status: 'confirmed' },
    { ageHours: 0.15, status: 'pending_payment' },
  ];
  for (let i = 0; i < 30; i++) plan.push({ ageHours: random.int(1, 24 * 30) });
  plan.sort((a, b) => b.ageHours - a.ageHours);

  plan.forEach((p, index) => {
    const seq = 100001 + index;
    const id = `ord_${seq}`;
    const placedAt = now - p.ageHours * HOUR;

    const registered = p.customerId
      ? store.users.find((u) => u.id === p.customerId)
      : p.status === 'pending_payment' || random.chance(0.4)
        ? undefined
        : random.pick(customers);
    const guest = registered ? undefined : random.pick(GUESTS);
    const name = registered?.name ?? guest![0];
    const contact = registered ? { email: registered.email, phone: registered.phone } : { email: guest![1], phone: guest![2] };
    const notifyChannels = registered
      ? (['email', ...(registered.phoneVerified ? ['sms'] : [])] as OrderRecord['notifyChannels'])
      : ([...(contact.email ? ['email'] : []), ...(contact.phone ? ['sms'] : [])] as OrderRecord['notifyChannels']);

    // Items
    const items: OrderItemRecord[] = [];
    const lineCount = random.int(1, 3);
    for (let l = 0; l < lineCount; l++) {
      const variant = random.pick(sellable);
      if (items.some((i) => i.variantId === variant.id)) continue;
      const quantity = Math.min(random.int(1, 2), variant.onHand - 1);
      if (quantity < 1) continue;
      const product = store.products.find((x) => x.id === variant.productId)!;
      items.push({
        id: `itm_${seq}_${l + 1}`,
        productId: product.id,
        productSlug: product.slug,
        variantId: variant.id,
        title: product.title,
        variantTitle: variantTitle(variant),
        options: variant.options,
        sku: variant.sku,
        image: productImage(product),
        unitPrice: variant.price,
        quantity,
      });
    }
    if (items.length === 0) return;

    // Status by age unless planned
    const age = p.ageHours;
    const status: OrderStatus =
      p.status ??
      (random.chance(0.1)
        ? 'cancelled'
        : age > 24 * 6
          ? random.chance(0.06) ? 'returned' : 'delivered'
          : age > 24 * 2
            ? random.pick(['shipped', 'delivered'] as const)
            : age > 12
              ? random.pick(['processing', 'shipped'] as const)
              : 'confirmed');
    const paymentMethod = status === 'pending_payment' ? 'sslcommerz' : random.chance(0.6) ? 'cod' : 'sslcommerz';

    const [area, city, postalCode] = random.pick(PLACES);
    const shippingAddress: ShippingAddress = {
      fullName: name,
      phone: contact.phone ?? '+8801700000000',
      line1: `House ${random.int(1, 99)}, Road ${random.int(1, 30)}`,
      area,
      city,
      postalCode,
      country: 'BD',
    };
    const delivery = city === 'Dhaka' ? store.settings.deliveryOptions[0] : store.settings.deliveryOptions[1];
    const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

    // Timeline
    const events: OrderEvent[] = [];
    const customerActor = registered ? { type: 'customer' as const, id: registered.id, name } : { type: 'customer' as const, name };
    const staff = { type: 'staff' as const, id: DEMO_USER_IDS.staff, name: 'Staff Demo' };
    let t = placedAt;
    let n = 0;
    const online = paymentMethod !== 'cod';
    events.push(event({ id }, ++n, t, { type: 'status_change', toStatus: online ? 'pending_payment' : 'confirmed', message: 'Order placed', actor: customerActor }));

    let paymentStatus: PaymentStatus = 'unpaid';
    const reached = (s: OrderStatus) => {
      const chain: OrderStatus[] = ['pending_payment', 'confirmed', 'processing', 'shipped', 'delivered', 'returned'];
      return status !== 'cancelled' && chain.indexOf(status) >= chain.indexOf(s);
    };
    if (online && (reached('confirmed') || (status === 'cancelled' && random.chance(0.5)))) {
      t += 0.1 * HOUR;
      paymentStatus = 'paid';
      events.push(event({ id }, ++n, t, { type: 'payment', fromStatus: 'pending_payment', toStatus: 'confirmed', message: 'Payment received via SSLCommerz', actor: { type: 'provider', name: 'SSLCommerz' } }));
    }
    if (reached('processing')) {
      t += random.int(2, 10) * HOUR;
      events.push(event({ id }, ++n, t, { type: 'status_change', fromStatus: 'confirmed', toStatus: 'processing', message: 'Packing started', actor: staff }));
    }
    let shipment: OrderRecord['shipment'];
    if (reached('shipped')) {
      t += random.int(3, 20) * HOUR;
      const courier = random.pick(COURIERS);
      const trackingNumber = `TRK${random.int(10_000_000, 99_999_999)}`;
      shipment = { courier, trackingNumber, shippedAt: new Date(t).toISOString() };
      events.push(event({ id }, ++n, t, { type: 'shipment', fromStatus: 'processing', toStatus: 'shipped', message: `Shipped with ${courier} (${trackingNumber})`, actor: staff }));
    }
    if (reached('delivered')) {
      t += random.int(20, 80) * HOUR;
      shipment!.deliveredAt = new Date(t).toISOString();
      events.push(event({ id }, ++n, t, { type: 'status_change', fromStatus: 'shipped', toStatus: 'delivered', message: 'Delivered', actor: staff }));
      if (!online) {
        paymentStatus = 'paid';
        events.push(event({ id }, ++n, t, { type: 'payment', message: 'Cash collected on delivery', actor: staff }));
      }
    }
    if (status === 'returned') {
      t += random.int(24, 72) * HOUR;
      paymentStatus = 'refunded';
      events.push(event({ id }, ++n, t, { type: 'status_change', fromStatus: 'delivered', toStatus: 'returned', message: 'Returned by customer', actor: staff }));
      events.push(event({ id }, ++n, t + HOUR, { type: 'payment', message: 'Refund sent', actor: staff }));
    }
    let cancelReason: string | undefined;
    if (status === 'cancelled') {
      t += random.int(1, 12) * HOUR;
      cancelReason = random.pick(['Customer changed their mind', 'Could not reach customer by phone', 'Ordered by mistake']);
      events.push(event({ id }, ++n, t, { type: 'status_change', fromStatus: 'confirmed', toStatus: 'cancelled', message: `Cancelled: ${cancelReason}`, actor: staff }));
      if (paymentStatus === 'paid') {
        paymentStatus = 'refunded';
        events.push(event({ id }, ++n, t + HOUR, { type: 'payment', message: 'Refund sent', actor: staff }));
      }
    }
    if (random.chance(0.2)) {
      events.push(event({ id }, ++n, t + 0.5 * HOUR, { type: 'note', message: 'Customer confirmed address by phone.', actor: staff, internal: true }));
    }
    // Keep events in time order and inside the past.
    const latest = Math.min(t, now - 60_000);
    events.forEach((e) => {
      if (new Date(e.createdAt).getTime() > now) e.createdAt = new Date(latest).toISOString();
    });
    if (shipment && new Date(shipment.shippedAt).getTime() > now) shipment.shippedAt = new Date(latest).toISOString();
    if (shipment?.deliveredAt && new Date(shipment.deliveredAt).getTime() > now) shipment.deliveredAt = new Date(latest).toISOString();

    // Stock: every order took stock when placed; cancelled orders gave it back.
    for (const item of items) {
      const variant = store.variants.find((v) => v.id === item.variantId)!;
      variant.onHand -= item.quantity;
      store.stockMovements.push({
        id: `stk_${id}_${item.id}_out`,
        variantId: variant.id,
        delta: -item.quantity,
        quantityAfter: variant.onHand,
        reason: 'order_placed',
        orderId: id,
        actor: { type: 'system' },
        createdAt: new Date(placedAt).toISOString(),
      });
      if (status === 'cancelled') {
        variant.onHand += item.quantity;
        store.stockMovements.push({
          id: `stk_${id}_${item.id}_back`,
          variantId: variant.id,
          delta: item.quantity,
          quantityAfter: variant.onHand,
          reason: 'order_cancelled',
          orderId: id,
          actor: staff,
          createdAt: new Date(Math.min(t, now)).toISOString(),
        });
      }
    }

    const order: OrderRecord = {
      id,
      orderNumber: `${store.settings.orderNumberPrefix}-${seq}`,
      userId: registered?.id,
      customerName: name,
      contact,
      notifyChannels,
      status,
      paymentStatus,
      paymentMethod,
      currency: store.settings.currency,
      items,
      subtotal,
      deliveryFee: delivery.fee,
      tax: 0,
      total: subtotal + delivery.fee,
      shippingAddress,
      delivery: { id: delivery.id, name: delivery.name, fee: delivery.fee },
      customerNote: random.pick(NOTES),
      shipment,
      events,
      placedAt: new Date(placedAt).toISOString(),
      updatedAt: new Date(Math.min(t, now)).toISOString(),
      paymentExpiresAt:
        status === 'pending_payment'
          ? new Date(placedAt + store.settings.unpaidOrderTimeoutMinutes * 60_000).toISOString()
          : undefined,
      cancelledAt: status === 'cancelled' ? new Date(Math.min(t, now)).toISOString() : undefined,
      cancelReason,
      trackingToken: `seedtoken${seq}`,
      stockReserved: status !== 'cancelled',
    };
    store.orders.push(order);

    if (online) {
      store.payments.push({
        id: `pay_${seq}`,
        orderId: id,
        provider: paymentMethod,
        status: paymentStatus === 'unpaid' ? 'initiated' : 'succeeded',
        amount: order.total,
        currency: order.currency,
        mode: 'test',
        createdAt: order.placedAt,
        completedAt: paymentStatus === 'unpaid' ? undefined : order.placedAt,
      });
    }
  });
  store.orderSequence = 100000 + plan.length;
}
