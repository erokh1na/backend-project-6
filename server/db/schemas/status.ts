import { pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const statuses = pgTable('statuses', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Status = typeof statuses.$inferSelect;
export type NewStatus = typeof statuses.$inferInsert;
