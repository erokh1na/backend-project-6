import _ from 'lodash';
import fastify from 'fastify';
import type { FastifyInstance } from 'fastify';
import { ne } from 'drizzle-orm';

import init from '../server/plugin.js';
import { tasks, users } from '../server/db/schemas/index.ts';
import encrypt from '../server/lib/secure.ts';
import { runMigrations } from '../server/db/index.ts';
import { findByEmail, findById } from '../server/lib/users.ts';
import { getTestData, getUserByEmail, prepareData } from './helpers/index.ts';
import { signIn } from './helpers/signIn.ts';

describe('test users CRUD', () => {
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
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('users'),
    });

    expect(response.statusCode).toBe(200);
  });

  it('new', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('newUser'),
    });

    expect(response.statusCode).toBe(200);
  });

  it('create', async () => {
    const params = testData.users.new;
    const response = await app.inject({
      method: 'POST',
      url: app.reverse('users'),
      payload: {
        data: params,
      },
    });

    expect(response.statusCode).toBe(302);
    const expected = {
      ..._.omit(params, 'password'),
      passwordDigest: encrypt(params.password),
    };
    const user = await findByEmail(app.db, params.email);
    expect(user).toMatchObject(expected);
  });

  it('create with wrong data', async () => {
    const params = {
      firstName: '',
      lastName: '',
      email: '1',
      password: '1',
    };

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('users'),
      payload: {
        data: params,
      },
    });

    expect(response.statusCode).toBe(200);
    const user = await findByEmail(app.db, params.email);
    expect(user).toBeUndefined();
  });

  it('edit', async () => {
    const { existing } = testData.users;
    const user = await getUserByEmail(app, existing.email);
    const cookies = await signIn(app, existing);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editUser', { id: user.id }),
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(user.email);
  });

  it('edit another user', async () => {
    const { existing: me } = testData.users;
    const [anotherUser] = await app.db.select().from(users).where(ne(users.email, me.email));
    const cookies = await signIn(app, me);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editUser', { id: anotherUser.id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));
  });

  it('edit without sign in', async () => {
    const user = await getUserByEmail(app, testData.users.existing.email);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('editUser', { id: user.id }),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('update', async () => {
    const { existing, new: params } = testData.users;
    const user = await getUserByEmail(app, existing.email);
    const cookies = await signIn(app, existing);

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('user', { id: user.id }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));

    const expected = {
      ..._.omit(params, 'password'),
      passwordDigest: encrypt(params.password),
    };
    const updatedUser = await findById(app.db, user.id);
    expect(updatedUser).toMatchObject(expected);
  });

  it('update with wrong data', async () => {
    const { existing } = testData.users;
    const user = await getUserByEmail(app, existing.email);
    const cookies = await signIn(app, existing);
    const params = {
      firstName: '',
      lastName: '',
      email: '1',
      password: '1',
    };

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('user', { id: user.id }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(200);

    const notUpdatedUser = await findById(app.db, user.id);
    expect(notUpdatedUser).toEqual(user);
  });

  it('update another user', async () => {
    const { existing: me, new: params } = testData.users;
    const [anotherUser] = await app.db.select().from(users).where(ne(users.email, me.email));
    const cookies = await signIn(app, me);

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('user', { id: anotherUser.id }),
      payload: { data: params },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));

    const notUpdatedUser = await findById(app.db, anotherUser.id);
    expect(notUpdatedUser).toEqual(anotherUser);
  });

  it('update without sign in', async () => {
    const { existing, new: params } = testData.users;
    const user = await getUserByEmail(app, existing.email);

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('user', { id: user.id }),
      payload: { data: params },
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));

    const notUpdatedUser = await findById(app.db, user.id);
    expect(notUpdatedUser).toEqual(user);
  });

  it('delete', async () => {
    const { existing } = testData.users;
    const user = await getUserByEmail(app, existing.email);
    const cookies = await signIn(app, existing);

    await app.db.delete(tasks);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('removeUser', { id: user.id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));

    const deletedUser = await findById(app.db, user.id);
    expect(deletedUser).toBeUndefined();
  });

  it('delete another user', async () => {
    const { existing: me } = testData.users;
    const [anotherUser] = await app.db.select().from(users).where(ne(users.email, me.email));
    const cookies = await signIn(app, me);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('removeUser', { id: anotherUser.id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('users'));

    const notDeletedUser = await findById(app.db, anotherUser.id);
    expect(notDeletedUser).toBeDefined();
  });

  it('delete without sign in', async () => {
    const user = await getUserByEmail(app, testData.users.existing.email);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('removeUser', { id: user.id }),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));

    const notDeletedUser = await findById(app.db, user.id);
    expect(notDeletedUser).toBeDefined();
  });

  it('does not delete a user linked to a task', async () => {
    const { existing } = testData.users;
    const user = await getUserByEmail(app, existing.email);
    const cookies = await signIn(app, existing);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('removeUser', { id: user.id }),
      cookies,
    });

    expect(response.statusCode).toBe(302);

    const notDeleted = await findById(app.db, user.id);
    expect(notDeleted).toBeDefined();
  });

  afterAll(async () => {
    await app.close();
  });
});
