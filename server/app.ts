import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fastifyStatic from '@fastify/static';
import fastifyView from '@fastify/view';
import fastifyFormbody from '@fastify/formbody';
import fastifySecureSession from '@fastify/secure-session';
import fastifyPassport from '@fastify/passport';
import fastifySensible from '@fastify/sensible';
import * as Sentry from '@sentry/node';
import { plugin as fastifyReverseRoutes } from 'fastify-reverse-routes';
import qs from 'qs';
import { Eta } from 'eta';
import i18next from 'i18next';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

import ru from './locales/ru.ts';
import en from './locales/en.ts';
import addRoutes from './routes/index.ts';
import getHelpers from './helpers/index.ts';
import { closeDb, createDb } from './db/index.ts';
import { findById } from './lib/users.ts';
import type { User } from './db/schemas/index.ts';
import fastifyMethodOverride from '@hexlet/fastify-method-override';
import FormStrategy from './lib/passportStrategies/FormStrategy.ts';

const __dirname = fileURLToPath(path.dirname(import.meta.url));

const mode = process.env.NODE_ENV || 'development';
// const isDevelopment = mode === 'development';

const setUpViews = (app: FastifyInstance) => {
  const helpers = getHelpers(app);
  const eta = new Eta();

  app.register(fastifyView, {
    engine: {
      eta,
    },
    defaultContext: {
      ...helpers,
      assetPath: (filename: string) => `/assets/${filename}`,
    },
    templates: path.join(__dirname, '..', 'server', 'views'),
  });

  app.decorateReply(
    'render',
    function render(this: FastifyReply, viewPath: string, locals?: object) {
      this.view(viewPath, { ...locals, reply: this });
    },
  );
};

const setUpStaticAssets = (app: FastifyInstance) => {
  const pathPublic = path.join(__dirname, '..', 'dist');
  app.register(fastifyStatic, {
    root: pathPublic,
    prefix: '/assets/',
  });
};

const setupLocalization = async () => {
  await i18next.init({
    lng: 'ru',
    fallbackLng: 'ru',
    // debug: isDevelopment,
    resources: {
      ru,
      en,
    },
  });
};

const addHooks = (app: FastifyInstance) => {
  app.addHook('preHandler', async (req, reply) => {
    const lang = req.session.get('lang') ?? 'ru';
    reply.locals = {
      isAuthenticated: () => req.isAuthenticated(),
      currentUser: req.user,
      lang,
      t: i18next.getFixedT(lang),
    };
  });
};

const setUpDatabase = (app: FastifyInstance) => {
  const db = createDb(mode);
  app.decorate('db', db);
  app.addHook('onClose', () => closeDb(db));
};

const getSessionKey = (): string => {
  const key = process.env.SESSION_KEY;
  if (!key) {
    throw new Error(
      'SESSION_KEY is not set. Copy .env.example to .env or set it in the environment',
    );
  }
  return key;
};

const registerPlugins = async (app: FastifyInstance) => {
  setUpDatabase(app);
  await app.register(fastifySensible);
  await app.register(fastifyReverseRoutes);
  await app.register(fastifyFormbody, { parser: qs.parse });
  await app.register(fastifySecureSession, {
    secret: getSessionKey(),
    // Типы плагина требуют соль вместе с secret. Это та же соль, которую плагин
    // берёт по умолчанию, поэтому старые куки сессий продолжают работать
    salt: Buffer.from('mq9hDxBVDbspDR6nLfFT1g==', 'base64'),
    cookie: {
      path: '/',
    },
  });

  fastifyPassport.registerUserDeserializer((user: Pick<User, 'id'>) => findById(app.db, user.id));
  fastifyPassport.registerUserSerializer((user) => Promise.resolve(user));
  fastifyPassport.use(new FormStrategy('form', app));
  await app.register(fastifyPassport.initialize());
  await app.register(fastifyPassport.secureSession());
  await app.decorate('fp', fastifyPassport);
  app.decorate(
    'authenticate',
    function authenticate(this: FastifyInstance, req: FastifyRequest, reply: FastifyReply) {
      return fastifyPassport
        .authenticate('form', {
          failureRedirect: app.reverse('root'),
          failureFlash: i18next.t('flash.authError'),
        })
        .call(this, req, reply);
    },
  );

  await app.register(fastifyMethodOverride);
};

export const options = {
  exposeHeadRoutes: false,
  querystringParser: (str: string) => qs.parse(str),
};

export default async (app: FastifyInstance, _options?: object) => {
  Sentry.setupFastifyErrorHandler(app);

  await setupLocalization();
  await registerPlugins(app);
  setUpViews(app);
  setUpStaticAssets(app);
  addRoutes(app);
  addHooks(app);

  return app;
};
