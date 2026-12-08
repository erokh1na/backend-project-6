import fastify, { type FastifyInstance } from 'fastify';
import qs from 'qs';
import {
  getStatusByName,
  getTaskByName,
  getTestData,
  getUserByEmail,
  getLabelByName,
  prepareData,
} from './helpers/index.ts';
import init from '../server/app.ts';
import { runMigrations } from '../server/db/index.ts';
import { signIn } from './helpers/signIn.ts';
import { findByName, findById } from '../server/lib/tasks.ts';

describe('test tasks crud', () => {
  let app: FastifyInstance;
  const testData = getTestData();

  beforeAll(async () => {
    app = fastify({
      exposeHeadRoutes: false,
      querystringParser: (str) => qs.parse(str),
      logger: { transport: { target: 'pino-pretty' } },
    });
    await init(app);
    await runMigrations(app.db);
  });

  beforeEach(async () => {
    await prepareData(app);
  });

  it('redirects unauthenticated user away from /tasks', async () => {
    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('root'));
  });

  it('creates a task with valid data and sets the current user as creator', async () => {
    const { existing: creatorData, another: executorData } = testData.users;
    const { existing: statusData } = testData.statuses;

    const creator = await getUserByEmail(app, creatorData.email);
    const executor = await getUserByEmail(app, executorData.email);
    const status = await getStatusByName(app, statusData.name);

    const cookies = await signIn(app, creatorData);

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('tasks'),
      cookies,
      payload: {
        data: {
          name: 'Task',
          description: 'Task description',
          statusId: String(status.id),
          executorId: String(executor.id),
        },
      },
    });

    const task = await getTaskByName(app, 'Task');

    expect(response.statusCode).toBe(302);
    expect(task).toMatchObject({
      name: 'Task',
      description: 'Task description',
      statusId: status.id,
      executorId: executor.id,
      creatorId: creator.id,
    });
  });

  it('should not create a task with an empty name', async () => {
    const { existing: creatorData } = testData.users;
    const { existing: statusData } = testData.statuses;

    const cookies = await signIn(app, creatorData);
    const status = await getStatusByName(app, statusData.name);

    const params = {
      name: '',
      description: 'Task description',
      statusId: String(status.id),
    };

    const response = await app.inject({
      method: 'POST',
      url: app.reverse('tasks'),
      payload: {
        data: params,
      },
      cookies,
    });

    const task = await findByName(app.db, params.name);

    expect(response.statusCode).toBe(200);
    expect(task).toBeUndefined();
  });

  it('should update a task', async () => {
    const { existing: creatorData } = testData.users;
    const { existing: statusData } = testData.statuses;
    const { existing: existingTaskData, new: newTaskData } = testData.tasks;

    const cookies = await signIn(app, creatorData);
    const status = await getStatusByName(app, statusData.name);
    const task = await getTaskByName(app, existingTaskData.name);

    const response = await app.inject({
      method: 'PATCH',
      url: app.reverse('task', { id: task.id }),
      payload: { data: { ...newTaskData, statusId: String(status.id) } },
      cookies,
    });

    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(app.reverse('tasks'));

    const updated = await findById(app.db, task.id);
    expect(updated).toMatchObject({ ...newTaskData, statusId: status.id });
  });

  it('should delete a task', async () => {
    const { existing: creatorData } = testData.users;
    const { existing: taskData } = testData.tasks;

    const cookies = await signIn(app, creatorData);
    const task = await getTaskByName(app, taskData.name);

    const response = await app.inject({
      method: 'DELETE',
      url: app.reverse('task', { id: task.id }),
      cookies,
    });

    const deletedTask = await findById(app.db, task.id);

    expect(response.statusCode).toBe(302);
    expect(deletedTask).toBeUndefined();
  });

  it('returns all tasks when no filters are set', async () => {
    const { existing: creatorData } = testData.users;
    const { existing: task1, third: task2, fourth: task3, fifth: task4 } = testData.tasks;

    const cookies = await signIn(app, creatorData);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
      query: {},
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(task1.name);
    expect(response.body).toContain(task2.name);
    expect(response.body).toContain(task3.name);
    expect(response.body).toContain(task4.name);
  });

  it('filters tasks by status', async () => {
    const { existing: creatorData } = testData.users;
    const { existing: statusData } = testData.statuses;
    const { existing: task1, third: task2, fourth: task3, fifth: task4 } = testData.tasks;

    const status = await getStatusByName(app, statusData.name);
    const cookies = await signIn(app, creatorData);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
      query: { 'data[statusId]': String(status.id) },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(task1.name);
    expect(response.body).toContain(task3.name);
    expect(response.body).not.toContain(task2.name);
    expect(response.body).not.toContain(task4.name);
  });

  it('filters tasks by executor', async () => {
    const { existing: creatorData, another: executorData } = testData.users;
    const { existing: task1, third: task2, fourth: task3, fifth: task4 } = testData.tasks;

    const executor = await getUserByEmail(app, executorData.email);
    const cookies = await signIn(app, creatorData);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
      query: { 'data[executorId]': String(executor.id) },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(task2.name);
    expect(response.body).toContain(task3.name);
    expect(response.body).not.toContain(task1.name);
    expect(response.body).not.toContain(task4.name);
  });

  it('filters tasks by label', async () => {
    const { existing: labelData } = testData.labels;
    const { existing: creatorData } = testData.users;
    const { existing: task1, third: task2, fourth: task3, fifth: task4 } = testData.tasks;

    const label = await getLabelByName(app, labelData.name);
    const cookies = await signIn(app, creatorData);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
      query: { 'data[labelId]': String(label.id) },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(task2.name);
    expect(response.body).toContain(task4.name);
    expect(response.body).not.toContain(task1.name);
    expect(response.body).not.toContain(task3.name);
  });

  it('shows only tasks created by the current user', async () => {
    const { existing: creatorData } = testData.users;
    const { existing: task1, third: task2, fourth: task3, fifth: task4 } = testData.tasks;

    const cookies = await signIn(app, creatorData);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
      query: { 'data[isCreator]': 'true' },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(task1.name);
    expect(response.body).toContain(task2.name);
    expect(response.body).not.toContain(task3.name);
    expect(response.body).not.toContain(task4.name);
  });

  it('combines several filters', async () => {
    const { existing: creatorData } = testData.users;
    const { existing: statusData } = testData.statuses;
    const { existing: task1, third: task2, fourth: task3, fifth: task4 } = testData.tasks;

    const status = await getStatusByName(app, statusData.name);
    const cookies = await signIn(app, creatorData);

    const response = await app.inject({
      method: 'GET',
      url: app.reverse('tasks'),
      query: {
        'data[isCreator]': 'true',
        'data[statusId]': String(status.id),
      },
      cookies,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body).toContain(task1.name);
    expect(response.body).not.toContain(task2.name);
    expect(response.body).not.toContain(task3.name);
    expect(response.body).not.toContain(task4.name);
  });

  afterAll(async () => {
    await app.close();
  });
});
