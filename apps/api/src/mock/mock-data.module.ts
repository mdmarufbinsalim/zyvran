import { Global, Module } from '@nestjs/common';
import { MockDataStore } from './mock-data.store.js';

/** Shared in-memory store used by every mock service. Removed once services use the database. */
@Global()
@Module({
  providers: [MockDataStore],
  exports: [MockDataStore],
})
export class MockDataModule {}
