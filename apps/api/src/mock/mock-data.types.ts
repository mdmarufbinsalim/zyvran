// Internal record shapes for the in-memory store. Amounts are minor units.
// These roughly mirror the future database tables (SPEC.md section 10).
import type {
  Actor,
  Address,
  ContactMethod,
  CredentialField,
  ImageRef,
  NotificationChannel,
  NotificationLogEntry,
  NotificationTemplate,
  OrderEvent,
  OrderStatus,
  PaymentMethodType,
  PaymentMode,
  PaymentStatus,
  ProductOption,
  ProductStatus,
  ShippingAddress,
  Shipment,
  SignInMethod,
  StockMovementReason,
  UserRole,
  UserStatus,
} from '@zyvran/contracts';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  phoneVerified: boolean;
  avatarUrl?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastActiveAt?: string;
}

export interface AddressRecord extends Address {
  userId: string;
}

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: ImageRef;
  parentId: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface ProductRecord {
  id: string;
  title: string;
  slug: string;
  description: string;
  status: ProductStatus;
  isFeatured: boolean;
  images: ImageRef[];
  categoryIds: string[];
  primaryCategoryId: string;
  options: ProductOption[];
  createdAt: string;
  updatedAt: string;
}

export interface VariantRecord {
  id: string;
  productId: string;
  sku: string;
  options: Record<string, string>;
  price: number;
  compareAtPrice?: number;
  onHand: number;
  lowStockThreshold: number;
  position: number;
  updatedAt: string;
}

export interface CartItemRecord {
  id: string;
  variantId: string;
  quantity: number;
  addedAt: string;
}

export interface CartRecord {
  id: string;
  userId?: string;
  items: CartItemRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItemRecord {
  id: string;
  productId: string;
  productSlug: string;
  variantId: string;
  title: string;
  variantTitle: string;
  options: Record<string, string>;
  sku: string;
  image?: ImageRef;
  unitPrice: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  contact: { email?: string; phone?: string };
  notifyChannels: ContactMethod[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  currency: string;
  items: OrderItemRecord[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  total: number;
  shippingAddress: ShippingAddress;
  delivery: { id: string; name: string; fee: number };
  customerNote?: string;
  shipment?: Shipment;
  events: OrderEvent[];
  placedAt: string;
  updatedAt: string;
  paymentExpiresAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
  trackingToken: string;
  /** True while the order holds stock. Cleared once stock is released, so it happens once. */
  stockReserved: boolean;
  idempotencyKey?: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  provider: string;
  status: 'initiated' | 'succeeded' | 'failed' | 'cancelled';
  amount: number;
  currency: string;
  mode: PaymentMode;
  createdAt: string;
  completedAt?: string;
}

export interface StockMovementRecord {
  id: string;
  variantId: string;
  delta: number;
  quantityAfter: number;
  reason: StockMovementReason;
  orderId?: string;
  note?: string;
  actor: Actor;
  createdAt: string;
}

export interface DeliveryOptionRecord {
  id: string;
  name: string;
  description?: string;
  fee: number;
  estimatedDays?: string;
  enabled: boolean;
}

export interface SettingsRecord {
  storeName: string;
  tagline?: string;
  currency: string;
  locale: string;
  supportEmail?: string;
  supportPhone?: string;
  orderNumberPrefix: string;
  unpaidOrderTimeoutMinutes: number;
  guestCheckout: { enabled: boolean; contactMethods: ContactMethod[] };
  signInMethods: SignInMethod[];
  deliveryOptions: DeliveryOptionRecord[];
}

export interface PaymentProviderRecord {
  code: string;
  displayName: string;
  description?: string;
  type: PaymentMethodType;
  enabled: boolean;
  mode: PaymentMode;
  supportedCurrencies: string[];
  credentialFields: CredentialField[];
  credentials: Record<string, string>;
  sortOrder: number;
}

export interface NotificationProviderRecord {
  channel: NotificationChannel;
  providerName: string;
  enabled: boolean;
  credentialFields: CredentialField[];
  credentials: Record<string, string>;
}

export type NotificationTemplateRecord = NotificationTemplate;

export interface NotificationLogRecord extends NotificationLogEntry {
  orderId?: string;
}

export interface MediaRecord {
  id: string;
  key: string;
  url: string;
  alt?: string;
  contentType: string;
  size: number;
  status: 'pending' | 'uploaded' | 'confirmed';
  createdAt: string;
}

export interface TrackingCodeRecord {
  orderNumber: string;
  code: string;
  expiresAt: string;
  attempts: number;
}
