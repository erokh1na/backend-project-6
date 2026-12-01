import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import init from '../server/plugin.js';
import { runMigrations } from '../server/db/index.ts';
import { getTestData, prepareData } from './helpers/index.ts';
import { signIn } from './helpers/signIn.ts';

describe('test session', () => {
  let app: FastifyInstance;
  let testData: ReturnType<typeof getTestData>;

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      logger: { transport: { target: 'pino-pretty' } },
    });
    await init(app);
    await runMigrations(app.db);
    await prepareData(app);
    testData = getTestData();
  });

  it('test sign in / sign out', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newSession'),
    });

    expect(response.statusCode).toBe(200);

    const cookie = await signIn(app, testData.users.existing);

    const responseSignOut = await app.inject({
      method: 'DELETE',
      url: app.reverse('session'),
      // используем полученные ранее куки
      cookies: cookie,
    });

    expect(responseSignOut.statusCode).toBe(302);
  });

  afterAll(async () => {
    // await knex.migrate.rollback();
    await app.close();
  });
});
