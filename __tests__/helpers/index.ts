import { URL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { users, statuses, type NewStatus, type Status } from '../../server/db/schemas/index.ts';
import type { NewUser, User } from '../../server/db/schemas/index.ts';
import { findByEmail } from '../../server/lib/users.ts';
import type { UserInput } from '../../server/lib/users.ts';
import { findByName, type StatusInput } from '../../server/lib/status.ts';

type TestData = {
  users: { new: UserInput; existing: UserInput };
  statuses: { new: StatusInput; another: StatusInput; existing: StatusInput };
};

const getFixturePath = (filename: string) => path.join('..', '..', '__fixtures__', filename);
const readFixture = (filename: string) =>
  fs.readFileSync(new URL(getFixturePath(filename), import.meta.url), 'utf-8').trim();
const getFixtureData = <T>(filename: string): T => JSON.parse(readFixture(filename));

export const getTestData = () => getFixtureData<TestData>('testData.json');

export const prepareData = async (app: FastifyInstance) => {
  await app.db.execute(sql`TRUNCATE TABLE users, statuses RESTART IDENTITY CASCADE`);
  await app.db.insert(users).values(getFixtureData<NewUser[]>('users.json'));
  await app.db.insert(statuses).values(getFixtureData<NewStatus[]>('statuses.json'));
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
  const status = await findByName(app.db, name);
  if (!status) {
    throw new Error(`Status ${name} not found in test database`);
  }
  return status;
};
