// Used only by the TypeORM CLI, against the compiled output (see migration:* scripts).
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database.config.js';

const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('DATABASE_URL is required to run migrations');
}

export default new DataSource({
  ...databaseOptions(url),
  entities: [import.meta.dirname + '/../**/*.entity.js'],
});
