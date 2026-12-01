import { URL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { sql } from 'drizzle-orm';
import type { FastifyInstance } from 'fastify';
import { users } from '../../server/db/schema.ts';
import type { NewUser, User } from '../../server/db/schema.ts';
import { findByEmail } from '../../server/lib/users.ts';
import type { UserInput } from '../../server/lib/users.ts';

type TestData = {
  users: {
    new: UserInput;
    existing: UserInput;
  };
};

const getFixturePath = (filename: string) => path.join('..', '..', '__fixtures__', filename);
const readFixture = (filename: string) =>
  fs.readFileSync(new URL(getFixturePath(filename), import.meta.url), 'utf-8').trim();
const getFixtureData = <T>(filename: string): T => JSON.parse(readFixture(filename));

export const getTestData = () => getFixtureData<TestData>('testData.json');

export const prepareData = async (app: FastifyInstance) => {
  await app.db.execute(sql`TRUNCATE TABLE users RESTART IDENTITY CASCADE`);
  await app.db.insert(users).values(getFixtureData<NewUser[]>('users.json'));
};

/** Пользователь из фикстур: если его нет в базе, тест падает сразу с понятной ошибкой */
export const getUserByEmail = async (app: FastifyInstance, email: string): Promise<User> => {
  const user = await findByEmail(app.db, email);
  if (!user) {
    throw new Error(`User ${email} not found in test database`);
  }
  return user;
};
