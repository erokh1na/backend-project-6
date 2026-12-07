import { defineRelations } from 'drizzle-orm';
import { tasks } from './tasks.ts';
import { statuses } from './status.ts';
import { users } from './user.ts';

export const relations = defineRelations({ tasks, statuses, users }, (r) => ({
  tasks: {
    status: r.one.statuses({
      from: r.tasks.statusId,
      to: r.statuses.id,
    }),
    creator: r.one.users({
      from: r.tasks.creatorId,
      to: r.users.id,
      alias: 'creator',
    }),
    executor: r.one.users({
      from: r.tasks.executorId,
      to: r.users.id,
      alias: 'executor',
    }),
  },
  statuses: {
    tasks: r.many.tasks(),
  },
  users: {
    createdTasks: r.many.tasks({
      from: r.users.id,
      to: r.tasks.creatorId,
      alias: 'creator',
    }),
    executedTasks: r.many.tasks({
      from: r.users.id,
      to: r.tasks.executorId,
      alias: 'executor',
    }),
  },
}));
