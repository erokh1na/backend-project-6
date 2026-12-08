import fastify, { type FastifyInstance } from 'fastify';
import { getTestData, prepareData } from './helpers/index.ts';
import init from '../server/app.ts';
import { runMigrations } from '../server/db/index.ts';
import { signIn } from './helpers/signIn.ts';
import { getLabelByName } from './helpers/index.ts';
import { findById, findByName } from '../server/lib/labels.ts';

describe('test labels crud', () => {
  let app: FastifyInstance;
  const testData = getTestData();

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      logger: { transport: { target: 'pino-pretty' } },
    });
    await init(app);
    await runMigrations(app.db);
  });

  beforeEach(async () => {
    await prepareData(app);
  });

  it('redirects unauthenticated user away from /labels', async () => {
    const response = await app.inject({
      method: 'GET',
      url: '/labels',
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('creates a label with valid data', async () => {
    const existing = testData.users.existing;

    const cookies = await signIn(app, existing);
    const params = { name: 'Открыто повторно' };

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('labels'),
      payload: {
        data: params,
      },
      cookies,
    });

    const label = await getLabelByName(app, params.name);

    expect(response.statusCode).toBe(302);
    expect(label.name).toBe(params.name);
  });

  it('does not create a label with an empty name', async () => {
    const existing = testData.users.existing;

    const cookies = await signIn(app, existing);
    const params = { name: '' };

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('labels'),
      payload: {
        data: params,
      },
      cookies,
    });

    const label = await findByName(app.db, params.name);

    expect(response.statusCode).toBe(200);
    expect(label).toBeUndefined();
  });

  it('updates a label', async () => {
    const { existing: existingUserData } = testData.users;
    const { existing: existingLabelData } = testData.labels;

    const label = await getLabelByName(app, existingLabelData.name);
    const cookies = await signIn(app, existingUserData);
    const params = { name: 'Открыто повторно' };

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('label', { id: label.id }),
      payload: {
        data: params,
      },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('labels'));

    const expected = await findById(app.db, label.id);
    expect(expected.name).toBe(params.name);
  });

  it('deletes a label', async () => {
    const { existing: existingUserData } = testData.users;
    const { deletable: deletableLabelData } = testData.labels;

    const label = await getLabelByName(app, deletableLabelData.name);
    const cookies = await signIn(app, existingUserData);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('label', { id: label.id }),
      cookies,
    });

    const deletedLabel = await findById(app.db, label.id);

    expect(response.statusCode).toBe(302);
    expect(deletedLabel).toBeUndefined();
  });

  afterAll(async () => {
    await app.close();
  });
});
