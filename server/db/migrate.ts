import { closeDb, createDb, runMigrations } from './index.ts';

const db = createDb(process.env.NODE_ENV ?? 'development');
await runMigrations(db);
await closeDb(db);
