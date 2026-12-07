import fastify, { type FastifyInstance } from 'fastify';
import {
  getStatusByName,
  getTaskByName,
  getTestData,
  getUserByEmail,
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

  afterAll(async () => {
    await app.close();
  });
});
