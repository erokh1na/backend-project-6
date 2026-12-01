import type { FastifyInstance } from 'fastify';

export default (app: FastifyInstance) => {
  app
    .get('/', { name: 'root' }, (_req, reply) => {
      reply.render('welcome/index');
    })
    .get('/protected', { name: 'protected', preValidation: app.authenticate }, (_req, reply) => {
      reply.render('welcome/index');
    });
};
