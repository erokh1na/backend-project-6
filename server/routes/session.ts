import i18next from 'i18next';
import type { FastifyInstance } from 'fastify';
import type { User } from '../db/schemas/index.ts';

type SignInForm = { email?: string; password?: string };

export default (app: FastifyInstance) => {
  app
    .get('/session/new', { name: 'newSession' }, (_req, reply) => {
      const signInForm: SignInForm = {};
      reply.render('session/new', { signInForm });
    })
    .post(
      '/session',
      { name: 'session' },
      app.fp.authenticate('form', async (req, reply, err, user) => {
        if (err) {
          throw app.httpErrors.internalServerError(err.message);
        }
        if (!user) {
          const { data: signInForm } = req.body as { data: SignInForm };
          const errors = {
            email: [i18next.t('flash.session.create.error')],
          };
          req.flash('error', i18next.t('flash.session.create.error'));
          reply.render('session/new', { signInForm, errors });
          return;
        }
        await req.logIn(user as User);
        req.flash('success', i18next.t('flash.session.create.success'));
        reply.redirect(app.reverse('root'));
      }),
    )
    .delete('/session', async (req, reply) => {
      await req.logOut();
      req.flash('info', i18next.t('flash.session.delete.success'));
      reply.redirect(app.reverse('root'));
      return reply;
    });
};
