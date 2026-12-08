import fastify, { type FastifyInstance } from 'fastify';
import init from '../server/plugin.js';
import { runMigrations } from '../server/db/index.ts';
import { getStatusByName, getTestData, prepareData } from './helpers/index.ts';
import { signIn } from './helpers/signIn.ts';
import { findAll, findByName, findById } from '../server/lib/status.ts';

describe('test statuses CRUD', () => {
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

  it('index', async () => {
    const cookies = await signIn(app, testData.users.existing);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('statuses'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it('new', async () => {
    const cookies = await signIn(app, testData.users.existing);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newStatus'),
      cookies,
    });

    expect(response.statusCode).toBe(200);
  });

  it('new without sign', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newStatus'),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('edit', async () => {
    const [status] = await findAll(app.db);
    const cookies = await signIn(app, testData.users.existing);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editStatus', { id: status.id }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(status.name);
  });

  it('edit without sign', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newStatus'),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('edit status with undefined id', async () => {
    const cookies = await signIn(app, testData.users.existing);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editStatus', { id: 9999 }),
      cookies,
    });

    expect(response.statusCode).toBe(404);
  });

  it('create', async () => {
    const cookies = await signIn(app, testData.users.existing);
    const { new: params } = testData.statuses;

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('statuses'),
      payload: {
        data: params,
      },
      cookies,
    });

    const status = await findByName(app.db, params.name);

    expect(response.statusCode).toBe(302);
    expect(status?.name).toBe(params.name);
  });

  it('create with empty name', async () => {
    const cookies = await signIn(app, testData.users.existing);
    const params = { name: '' };

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('statuses'),
      payload: {
        data: params,
      },
      cookies,
    });

    const status = await findByName(app.db, params.name);

    expect(response.statusCode).toBe(200);
    expect(status).toBeUndefined();
  });

  it('create with duplicate name', async () => {
    const { existing } = testData.statuses;
    const cookies = await signIn(app, testData.users.existing);
    const before = await findAll(app.db);

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('statuses'),
      payload: { data: existing },
      cookies,
    });

    expect(response.statusCode).toBe(200);

    const after = await findAll(app.db);
    expect(after).toHaveLength(before.length);
  });

  it('create without sign in', async () => {
    const params = 'В работе';

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('statuses'),
      payload: {
        data: params,
      },
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('update', async () => {
    const { existing, new: params } = testData.statuses;
    const status = await getStatusByName(app, existing.name);
    const cookies = await signIn(app, testData.users.existing);

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('status', { id: status.id }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('statuses'));

    const updated = await findById(app.db, status.id);
    expect(updated).toMatchObject(params);
  });

  it('update with empty name', async () => {
    const { existing } = testData.statuses;
    const status = await getStatusByName(app, existing.name);
    const cookies = await signIn(app, testData.users.existing);
    const params = { name: '' };

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('status', { id: status.id }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(200);

    const notUpdatedStatus = await findById(app.db, status.id);
    expect(notUpdatedStatus).toEqual(status);
  });

  it('update with duplicate name', async () => {
    const { existing, another } = testData.statuses;
    const status = await getStatusByName(app, existing.name);
    const cookies = await signIn(app, testData.users.existing);

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('status', { id: status.id }),
      payload: { data: another },
      cookies,
    });

    expect(response.statusCode).toBe(200);

    const notUpdated = await findById(app.db, status.id);
    expect(notUpdated).toEqual(status);
  });

  it('update with same name', async () => {
    const { existing } = testData.statuses;
    const status = await getStatusByName(app, existing.name);
    const cookies = await signIn(app, testData.users.existing);
    const params = { name: existing.name };

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('status', { id: status.id }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);

    const updated = await findById(app.db, status.id);
    expect(updated).toMatchObject(params);
  });

  it('delete', async () => {
    const { deletable } = testData.statuses;
    const status = await getStatusByName(app, deletable.name);
    const cookies = await signIn(app, testData.users.existing);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('status', { id: status.id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);

    const deletedStatus = await findById(app.db, status.id);
    expect(deletedStatus).toBeUndefined();
  });

  it('delete without sign', async () => {
    const { existing } = testData.statuses;
    const status = await getStatusByName(app, existing.name);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('status', { id: status.id }),
    });

    expect(response.statusCode).toBe(302);

    const notDeletedStatus = await findById(app.db, status.id);
    expect(notDeletedStatus).toBeDefined();
  });

  afterAll(async () => {
    await app.close();
  });
});
