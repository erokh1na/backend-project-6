import { pgTable, integer, primaryKey } from 'drizzle-orm/pg-core';
import { labels } from './labels.ts';
import { tasks } from './tasks.ts';

export const labelsToTasks = pgTable(
  'labels_to_tasks',
  {
    labelId: integer('label_id')
      .notNull()
      .references(() => labels.id, { onDelete: 'restrict' }),
    taskId: integer('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.labelId, t.taskId] })],
);

export type LabelsToTasks = typeof labelsToTasks.$inferSelect;
export type NewLabelToTask = typeof labelsToTasks.$inferInsert;
