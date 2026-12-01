import _ from 'lodash';
import i18next from 'i18next';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { User } from '../db/schema.ts';
import { create, findAll, remove, update, validate } from '../lib/users.ts';
import type { UserInput } from '../lib/users.ts';

type UserParams = { id: string };
type UserBody = { data: UserInput };

export default (app: FastifyInstance) => {
  const getCurrentUser = (req: FastifyRequest): User => {
    if (!req.user) {
      throw app.httpErrors.unauthorized();
    }
    return req.user;
  };

  const requireSelf = async (req: FastifyRequest<{ Params: UserParams }>, reply: FastifyReply) => {
    if (Number(req.params.id) !== getCurrentUser(req).id) {
      req.flash('error', i18next.t('flash.users.accessDenied'));
      return reply.redirect(app.reverse('users'));
    }
  };

  app
    .get('/users', { name: 'users' }, async (_req, reply) => {
      const allUsers = await findAll(app.db);
      reply.render('users/index', { users: allUsers });
      return reply;
    })
    .get('/users/new', { name: 'newUser' }, (_req, reply) => {
      reply.render('users/new', { user: {} });
    })
    .post<{ Body: UserBody }>('/users', async (req, reply) => {
      const { data } = req.body;
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        req.flash('error', i18next.t('flash.users.create.error'));
        reply.render('users/new', { user: data, errors });
        return reply;
      }

      await create(app.db, data);
      req.flash('info', i18next.t('flash.users.create.success'));
      reply.redirect(app.reverse('root'));
      return reply;
    })
    .get<{ Params: UserParams }>(
      '/users/:id/edit',
      { name: 'editUser', preValidation: app.authenticate, preHandler: requireSelf },
      async (req, reply) => {
        reply.render('users/edit', { user: getCurrentUser(req) });
        return reply;
      },
    )
    .patch<{ Params: UserParams; Body: UserBody }>(
      '/users/:id',
      { name: 'user', preValidation: app.authenticate, preHandler: requireSelf },
      async (req, reply) => {
        const { data } = req.body;
        const user = getCurrentUser(req);
        const errors = await validate(app.db, data, { userId: user.id });

        if (!_.isEmpty(errors)) {
          req.flash('error', i18next.t('flash.users.edit.error'));
          reply.render('users/edit', { user: { ...data, id: user.id }, errors });
          return reply;
        }

        await update(app.db, user.id, data);
        req.flash('info', i18next.t('flash.users.edit.success'));
        reply.redirect(app.reverse('users'));
        return reply;
      },
    )
    .delete<{ Params: UserParams }>(
      '/users/:id',
      { name: 'removeUser', preValidation: app.authenticate, preHandler: requireSelf },
      async (req, reply) => {
        const user = getCurrentUser(req);

        try {
          await remove(app.db, user.id);
          await req.logout();
          req.flash('info', i18next.t('flash.users.remove.success'));
          reply.redirect(app.reverse('users'));
          return reply;
        } catch {
          req.flash('error', i18next.t('flash.users.remove.error'));
          reply.redirect(app.reverse('users'));
          return reply;
        }
      },
    );
};
