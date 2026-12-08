import { Injectable, Logger } from '@nestjs/common';
import type {
  AddressRecord,
  CartRecord,
  CategoryRecord,
  MediaRecord,
  NotificationLogRecord,
  NotificationProviderRecord,
  NotificationTemplateRecord,
  OrderRecord,
  PaymentProviderRecord,
  PaymentRecord,
  ProductRecord,
  SettingsRecord,
  StockMovementRecord,
  TrackingCodeRecord,
  UserRecord,
  VariantRecord,
} from './mock-data.types.js';
import { seedMockData } from './seed/index.js';

/**
 * In-memory data for the mock API. Seeded the same way on every start, so seed
 * ids and URLs are stable. Changes made at runtime are lost on restart and, on
 * Vercel, are not shared between function instances.
 */
@Injectable()
export class MockDataStore {
  private readonly logger = new Logger(MockDataStore.name);

  users: UserRecord[] = [];
  addresses: AddressRecord[] = [];
  categories: CategoryRecord[] = [];
  products: ProductRecord[] = [];
  variants: VariantRecord[] = [];
  carts: CartRecord[] = [];
  orders: OrderRecord[] = [];
  payments: PaymentRecord[] = [];
  stockMovements: StockMovementRecord[] = [];
  paymentProviders: PaymentProviderRecord[] = [];
  notificationProviders: NotificationProviderRecord[] = [];
  notificationTemplates: NotificationTemplateRecord[] = [];
  notificationLog: NotificationLogRecord[] = [];
  media: MediaRecord[] = [];
  trackingCodes: TrackingCodeRecord[] = [];
  settings!: SettingsRecord;

  orderSequence = 100000;

  constructor() {
    seedMockData(this);
    this.logger.log(
      `Mock data seeded: ${this.products.length} products, ${this.categories.length} categories, ${this.orders.length} orders`,
    );
  }

  nextOrderNumber(): string {
    this.orderSequence += 1;
    return `${this.settings.orderNumberPrefix}-${this.orderSequence}`;
  }
}
