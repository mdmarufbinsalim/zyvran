import { Module, type DynamicModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseOptions } from './database/database.config.js';
import { HealthModule } from './health/health.module.js';

// The database is optional at this stage so the first deploy works without one.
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
  imports: [ConfigModule.forRoot({ isGlobal: true }), ...databaseImports, HealthModule],
})
export class AppModule {}
