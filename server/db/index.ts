import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import { migrate as migratePg } from 'drizzle-orm/node-postgres/migrator';
import { relations } from './schemas/index.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const migrationsFolder = path.join(root, 'drizzle');

/**
 * База везде PostgreSQL. Задан DATABASE_URL (Render, свой сервер) — подключаемся к нему.
 * Не задан — работает встроенный PGlite: тот же PostgreSQL внутри процесса,
 * данные в каталоге .pglite. Тесты всегда идут на PGlite в памяти.
 */
export const createDb = (mode: string) => {
  const url = process.env.DATABASE_URL;
  if (url && mode !== 'test') {
    return drizzlePg(url, { relations });
  }

  const dataDir = mode === 'test' ? undefined : path.join(root, '.pglite');
  return drizzlePglite({ client: new PGlite(dataDir), relations });
};

/**
 * База одного из двух драйверов. Запросы у PGlite и node-postgres одинаковые,
 * поэтому остальному коду неважно, какой из них выбран.
 */
export type Db = ReturnType<typeof createDb>;

const isPglite = (db: Db): db is ReturnType<typeof drizzlePglite<never, typeof relations>> =>
  db.$client instanceof PGlite;

export const runMigrations = (db: Db) =>
  isPglite(db) ? migratePglite(db, { migrationsFolder }) : migratePg(db, { migrationsFolder });

export const closeDb = (db: Db) => (isPglite(db) ? db.$client.close() : db.$client.end());
