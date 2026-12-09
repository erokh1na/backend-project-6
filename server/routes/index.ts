import type { FastifyInstance } from 'fastify';
import welcome from './welcome.ts';
import users from './users.ts';
import session from './session.ts';
import statuses from './statuses.ts';
import tasks from './tasks.ts';
import labels from './labels.ts';
import language from './language.ts';

const controllers = [welcome, users, session, statuses, tasks, labels, language];

export default (app: FastifyInstance) => {
  controllers.forEach((f) => {
    f(app);
  });
};
