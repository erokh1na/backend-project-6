import type { FastifyInstance } from 'fastify';

export default (app: FastifyInstance) => {
  app.post('/language', { name: 'language' }, async (req, reply) => {
    const { lang } = req.body as { lang?: string };
    if (lang && ['ru', 'en'].includes(lang)) {
      req.session.set('lang', lang as 'ru' | 'en');
    }
    return reply.redirect(req.headers.referer ?? app.reverse('root'));
  });
};
