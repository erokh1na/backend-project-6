import type { FastifyInstance } from 'fastify';
import welcome from './welcome.ts';
import users from './users.ts';
import session from './session.ts';
import statuses from './statuses.ts';

const controllers = [welcome, users, session, statuses];

export default (app: FastifyInstance) => {
  controllers.forEach((f) => {
    f(app);
  });
};
