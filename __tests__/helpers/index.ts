import { URL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import {
  users,
  statuses,
  tasks,
  labels,
  labelsToTasks,
  type NewStatus,
  type Status,
  type Label,
  type NewTask,
  type NewLabel,
  type NewLabelToTask,
} from '../../server/db/schemas/index.ts';
import type { NewUser, User } from '../../server/db/schemas/index.ts';
import { findByEmail } from '../../server/lib/users.ts';
import type { UserInput } from '../../server/lib/users.ts';
import type { LabelInput } from '../../server/lib/labels.ts';
import { findByName as findStatusByName, type StatusInput } from '../../server/lib/status.ts';
import { findByName as findTaskByName } from '../../server/lib/tasks.ts';
import { findByName as findLabelByName } from '../../server/lib/labels.ts';

type TestData = {
  users: { new: UserInput; another: UserInput; existing: UserInput };
  statuses: {
    new: StatusInput;
    another: StatusInput;
    existing: StatusInput;
    deletable: StatusInput;
  };
  labels: { new: LabelInput; another: LabelInput; existing: LabelInput; deletable: LabelInput };
  tasks: {
    new: { name: string; description: string };
    existing: { name: string; description: string };
    third: { name: string; description: string };
    fourth: { name: string; description: string };
    fifth: { name: string; description: string };
  };
};

const getFixturePath = (filename: string) => path.join('..', '..', '__fixtures__', filename);
const readFixture = (filename: string) =>
  fs.readFileSync(new URL(getFixturePath(filename), import.meta.url), 'utf-8').trim();
const getFixtureData = <T>(filename: string): T => JSON.parse(readFixture(filename));

export const getTestData = () => getFixtureData<TestData>('testData.json');

export const prepareData = async (app: FastifyInstance) => {
  await app.db.execute(sql`TRUNCATE TABLE users, statuses, labels, tasks RESTART IDENTITY CASCADE`);
  await app.db.insert(users).values(getFixtureData<NewUser[]>('users.json'));
  await app.db.insert(statuses).values(getFixtureData<NewStatus[]>('statuses.json'));
  await app.db.insert(labels).values(getFixtureData<NewLabel[]>('labels.json'));
  await app.db.insert(tasks).values(getFixtureData<NewTask[]>('tasks.json'));
  await app.db
    .insert(labelsToTasks)
    .values(getFixtureData<NewLabelToTask[]>('labels_to_tasks.json'));
};

/** Пользователь из фикстур: если его нет в базе, тест падает сразу с понятной ошибкой */
export const getUserByEmail = async (app: FastifyInstance, email: string): Promise<User> => {
  const user = await findByEmail(app.db, email);
  if (!user) {
    throw new Error(`User ${email} not found in test database`);
  }
  return user;
};

export const getStatusByName = async (app: FastifyInstance, name: string): Promise<Status> => {
  const status = await findStatusByName(app.db, name);
  if (!status) {
    throw new Error(`Status ${name} not found in test database`);
  }
  return status;
};

export const getLabelByName = async (app: FastifyInstance, name: string): Promise<Label> => {
  const label = await findLabelByName(app.db, name);
  if (!label) {
    throw new Error(`Label ${name} not found in test database`);
  }
  return label;
};

export const getTaskByName = async (app: FastifyInstance, name: string) => {
  const task = await findTaskByName(app.db, name);
  if (!task) {
    throw new Error(`Task ${name} not found in test database`);
  }
  return task;
};
