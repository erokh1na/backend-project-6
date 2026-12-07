import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { statuses } from './status.ts';
import { users } from './user.ts';

export const tasks = pgTable('tasks', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description'),
  statusId: integer('status_id')
    .notNull()
    .references(() => statuses.id, { onDelete: 'restrict' }),
  creatorId: integer('creator_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  executorId: integer('executor_id').references(() => users.id, { onDelete: 'restrict' }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
