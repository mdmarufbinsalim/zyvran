import type { DataSourceOptions } from 'typeorm';

/**
 * Shared TypeORM options for the app and the migration CLI.
 * Never use `synchronize`: schema changes go through migrations (SPEC.md section 13).
 */
export function databaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    synchronize: false,
    migrationsRun: false,
    migrations: [import.meta.dirname + '/migrations/*.js'],
    // Small pool: serverless functions open one pool per instance.
    extra: { max: 5 },
  };
}
