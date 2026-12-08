import type { MockDataStore } from '../mock-data.store.js';
import { seedCatalog } from './catalog.seed.js';
import { seedOrders } from './orders.seed.js';
import { seedNotifications, seedPaymentProviders } from './providers.seed.js';
import { createRandom } from './random.js';
import { seedSettings } from './settings.seed.js';
import { seedUsers } from './users.seed.js';

/** Fills the store with demo data. Order matters: orders use products and users. */
export function seedMockData(store: MockDataStore) {
  const random = createRandom(20261208);
  seedSettings(store);
  seedUsers(store);
  seedCatalog(store, random);
  seedPaymentProviders(store);
  seedNotifications(store);
  seedOrders(store, random);
}
