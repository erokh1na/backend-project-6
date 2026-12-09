import type { FastifyInstance } from 'fastify';
import {
  findAll,
  findById,
  validate,
  create,
  update,
  remove,
  type TasksInput,
  type TasksFilters,
} from '../lib/tasks.ts';
import { findAll as findAllStatuses } from '../lib/status.ts';
import { findAll as findAllUsers } from '../lib/users.ts';
import { findAll as findAllLabels } from '../lib/labels.ts';
import i18next from 'i18next';
import _ from 'lodash';

type TaskParams = { id: string };
type TaskBody = { data: TasksInput };
type TasksQuery = { data: TasksFilters };

export default (app: FastifyInstance) => {
  const auth = { preValidation: app.authenticate };

  const loadFormData = async () => {
    const [statuses, labels, users] = await Promise.all([
      findAllStatuses(app.db),
      findAllLabels(app.db),
      findAllUsers(app.db),
    ]);
    return {
      statuses,
      labels,
      users: users.map((u) => ({ id: u.id, name: `${u.firstName} ${u.lastName}` })),
    };
  };

  app
    .get<{ Querystring: TasksQuery }>('/tasks', { name: 'tasks', ...auth }, async (req, reply) => {
      const filters = req.query.data;
      const currentUserId = req.user!.id;
      const tasks = await findAll(app.db, filters, currentUserId);

      reply.render('/tasks/index', { tasks, filters, ...(await loadFormData()) });
      return reply;
    })
    .get<{ Params: TaskParams }>('/tasks/:id', { name: 'oneTask', ...auth }, async (req, reply) => {
      const id = +req.params.id;

      const task = await findById(app.db, id);

      console.log('task111', task);

      if (!task) {
        reply.code(404).render('/errors/404');
        return reply;
      }

      reply.render('/tasks/one', { task });
      return reply;
    })
    .get('/tasks/new', { name: 'newTask', ...auth }, async (_req, reply) => {
      reply.render('tasks/new', { task: {}, ...(await loadFormData()) });
      return reply;
    })
    .post<{ Body: TaskBody }>('/tasks', { ...auth }, async (req, reply) => {
      const data = req.body.data;
      const creator = req.user!;
      const errors = validate(data);

      if (!_.isEmpty(errors)) {
        reply.render('tasks/new', {
          task: data,
          errors,
          ...(await loadFormData()),
        });
        return reply;
      }

      await create(app.db, data, creator.id);
      req.flash('info', i18next.t('flash.tasks.create.success'));
      reply.redirect('/tasks');
      return reply;
    })
    .get<{ Params: TaskParams }>(
      '/tasks/:id/edit',
      { name: 'editTasks', ...auth },
      async (req, reply) => {
        const id = +req.params.id;
        const task = await findById(app.db, id);

        if (!task) {
          reply.code(404).render('/errors/404');
          return reply;
        }

        reply.render('tasks/edit', {
          task,
          ...(await loadFormData()),
        });
        return reply;
      },
    )
    .patch<{ Params: TaskParams; Body: TaskBody }>(
      '/tasks/:id',
      { name: 'task', ...auth },
      async (req, reply) => {
        const id = +req.params.id;
        const data = req.body.data;
        const task = await findById(app.db, id);

        if (!task) {
          reply.code(404).render('/errors/404');
          return reply;
        }

        const errors = validate(data);

        if (!_.isEmpty(errors)) {
          reply.render('tasks/edit', {
            task: { ...data, id },
            errors,
            ...(await loadFormData()),
          });
          return reply;
        }

        await update(app.db, id, data);
        req.flash('info', i18next.t('flash.tasks.update.success'));
        reply.redirect('/tasks');
        return reply;
      },
    )
    .delete<{ Params: TaskParams }>(
      '/tasks/:id',
      { name: 'removeTasks', ...auth },
      async (req, reply) => {
        const id = +req.params.id;

        try {
          await remove(app.db, id);
          req.flash('info', i18next.t('flash.tasks.remove.success'));
        } catch {
          req.flash('info', i18next.t('flash.tasks.remove.error'));
        }

        reply.redirect('/tasks');
        return reply;
      },
    );
};
