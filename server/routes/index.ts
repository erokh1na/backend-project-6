import type { FastifyInstance } from 'fastify';
import welcome from './welcome.ts';
import users from './users.ts';
import session from './session.ts';

const controllers = [welcome, users, session];

export default (app: FastifyInstance) => {
  controllers.forEach((f) => {
    f(app);
  });
};
