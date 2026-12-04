import type { StatusInput } from '../lib/status.ts';
import type { FastifyInstance } from 'fastify';
import { findAll, validate, create, findById, update, remove } from '../lib/status.ts';
import i18next from 'i18next';
import _ from 'lodash';

type StatusParams = { id: string };
type StatusBody = { data: StatusInput };

export default (app: FastifyInstance) => {
  const auth = { preValidation: app.authenticate };

  app
    .get('/statuses', { name: 'statuses' }, async (_req, reply) => {
      const statuses = await findAll(app.db);

      reply.render('/statuses/index', { statuses });
      return reply;
    })
    .get('/statuses/new', { name: 'newStatus', ...auth }, (_req, reply) => {
      reply.render('/statuses/new', { status: {} });
    })
    .post<{ Body: StatusBody }>('/statuses', { ...auth }, async (req, reply) => {
      const { data } = req.body;
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        reply.render('/statuses/new', { status: data, errors });
        return reply;
      }

      await create(app.db, data);
      req.flash('info', i18next.t('flash.statuses.create.success'));
      reply.redirect('/statuses');
      return reply;
    })
    .get<{ Params: StatusParams }>(
      '/statuses/:id/edit',
      { name: 'editStatus', ...auth },
      async (req, reply) => {
        const id = +req.params.id;
        const status = await findById(app.db, id);

        if (!status) {
          reply.code(404).render('/errors/404');
          return reply;
        }

        reply.render('/statuses/edit', { status });
        return reply;
      },
    )
    .patch<{ Params: StatusParams; Body: StatusBody }>(
      '/statuses/:id',
      { name: 'status', ...auth },
      async (req, reply) => {
        const { data } = req.body;
        const id = +req.params.id;
        const status = await findById(app.db, id);

        if (!status) {
          reply.code(404).render('/errors/404');
          return reply;
        }

        const errors = await validate(app.db, data, { statusId: id });

        if (!_.isEmpty(errors)) {
          req.flash('error', i18next.t('flash.statuses.update.error'));
          reply.render('/statuses/edit', { status: { ...data, id }, errors });
          return reply;
        }

        await update(app.db, id, data);
        req.flash('info', i18next.t('flash.statuses.update.success'));
        reply.redirect('/statuses');
        return reply;
      },
    )
    .delete<{ Params: StatusParams }>(
      '/statuses/:id',
      { name: 'removeStatus', ...auth },
      async (req, reply) => {
        const id = +req.params.id;

        try {
          await remove(app.db, id);
          req.flash('info', i18next.t('flash.statuses.remove.success'));
          reply.redirect('/statuses');
          return reply;
        } catch {
          req.flash('error', i18next.t('flash.statuses.remove.error'));
          reply.redirect('/statuses');
          return reply;
        }
      },
    );
};
