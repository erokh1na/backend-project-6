import type { LabelInput } from '../lib/labels.ts';
import type { FastifyInstance } from 'fastify';
import { findAll, findById, validate, create, update, remove } from '../lib/labels.ts';
import _ from 'lodash';
import i18next from 'i18next';

type LabelParams = { id: string };
type LabelBody = { data: LabelInput };

export default (app: FastifyInstance) => {
  const auth = { preValidation: app.authenticate };

  app
    .get('/labels', { name: 'labels', ...auth }, async (req, reply) => {
      const labels = await findAll(app.db);

      reply.render('/labels/index', { labels });
      return reply;
    })
    .get('/labels/new', { name: 'newLabel', ...auth }, (req, reply) => {
      reply.render('labels/new', { label: {} });
    })
    .post<{ Body: LabelBody }>('/labels', { ...auth }, async (req, reply) => {
      const data = req.body.data;
      const errors = await validate(app.db, data);

      if (!_.isEmpty(errors)) {
        reply.render('labels/new', { label: data, errors });
        return reply;
      }

      await create(app.db, data);
      req.flash('info', i18next.t('flash.labels.create.success'));
      reply.redirect('/labels');
      return reply;
    })
    .get<{ Params: LabelParams }>(
      '/labels/:id/edit',
      { name: 'editLabel', ...auth },
      async (req, reply) => {
        const id = +req.params.id;
        const label = await findById(app.db, id);

        if (!label) {
          reply.code(404).render('/errors/404');
          return reply;
        }

        reply.render('labels/edit', { label });
        return reply;
      },
    )
    .patch<{ Params: LabelParams; Body: LabelBody }>(
      '/labels/:id',
      { name: 'label', ...auth },
      async (req, reply) => {
        const data = req.body.data;
        const id = +req.params.id;
        const label = await findById(app.db, id);

        if (!label) {
          reply.code(404).render('/errors/404');
          return reply;
        }

        const errors = await validate(app.db, data, { labelId: id });

        if (!_.isEmpty(errors)) {
          reply.render('labels/edit', { label: { ...data, id }, errors });
          return reply;
        }

        await update(app.db, id, data);
        req.flash('info', i18next.t('flash.labels.update.success'));
        reply.redirect('/labels');
        return reply;
      },
    )
    .delete<{ Params: LabelParams }>(
      '/labels/:id',
      { name: 'removeLabel', ...auth },
      async (req, reply) => {
        const id = +req.params.id;

        try {
          await remove(app.db, id);
          req.flash('info', i18next.t('flash.labels.remove.success'));
        } catch {
          req.flash('info', i18next.t('flash.labels.remove.error'));
        }

        reply.redirect('/labels');
        return reply;
      },
    );
};
