import { Module, type DynamicModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseOptions } from './database/database.config.js';
import { MockDataModule } from './mock/mock-data.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CartModule } from './modules/cart/cart.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { CheckoutModule } from './modules/checkout/checkout.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { InventoryModule } from './modules/inventory/inventory.module.js';
import { MediaModule } from './modules/media/media.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { PaymentsModule } from './modules/payments/payments.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { SettingsModule } from './modules/settings/settings.module.js';
import { UsersModule } from './modules/users/users.module.js';

// Not used by the mock services. Kept so the database can be connected later.
const databaseImports: DynamicModule[] = process.env.DATABASE_URL
  ? [
      TypeOrmModule.forRootAsync({
        useFactory: () => ({
          ...databaseOptions(process.env.DATABASE_URL as string),
          autoLoadEntities: true,
          retryAttempts: 2,
          retryDelay: 1000,
        }),
      }),
    ]
  : [];

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ...databaseImports,
    // All services are mocks backed by this in-memory store for now.
    MockDataModule,
    HealthModule,
    AuthModule,
    SettingsModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,
    InventoryModule,
    CartModule,
    CheckoutModule,
    OrdersModule,
    PaymentsModule,
    NotificationsModule,
    MediaModule,
    DashboardModule,
  ],
})
export class AppModule {}
