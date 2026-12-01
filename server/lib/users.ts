import { eq } from 'drizzle-orm';
import i18next from 'i18next';
import { z } from 'zod';
import type { Db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import type { User } from '../db/schema.ts';
import encrypt from './secure.ts';

const minPasswordLength = 3;

// Сообщения берутся из i18next в момент вызова, поэтому схема собирается функцией
const buildSchema = () => {
  const messages = {
    required: i18next.t('validation.required'),
    passwordLength: i18next.t('validation.users.passwordLength'),
    emailFormat: i18next.t('validation.users.emailFormat'),
  };

  return z.object({
    firstName: z.string().min(1, { error: messages.required }),
    lastName: z.string().min(1, { error: messages.required }),
    email: z
      .string()
      .min(1, { error: messages.required })
      .pipe(z.email({ error: messages.emailFormat })),
    password: z.string().min(minPasswordLength, { error: messages.passwordLength }),
  });
};

/** Данные формы пользователя: регистрация и редактирование */
export type UserInput = z.infer<ReturnType<typeof buildSchema>>;

/** Ошибки в виде { поле: ['сообщение'] }, пустой объект означает валидные данные */
export type ValidationErrors = Partial<Record<keyof UserInput, string[]>>;

export const findByEmail = async (db: Db, email: string): Promise<User | undefined> => {
  const [user] = await db.select().from(users).where(eq(users.email, email));
  return user;
};

export const findById = async (db: Db, id: number): Promise<User | undefined> => {
  const [user] = await db.select().from(users).where(eq(users.id, id));
  return user;
};

export const findAll = (db: Db): Promise<User[]> => db.select().from(users);

export const verifyPassword = (user: User, password: string): boolean =>
  encrypt(password) === user.passwordDigest;

export const create = (db: Db, { firstName, lastName, email, password }: UserInput) =>
  db.insert(users).values({ firstName, lastName, email, passwordDigest: encrypt(password) });

export const update = (db: Db, id: number, { firstName, lastName, email, password }: UserInput) =>
  db
    .update(users)
    .set({ firstName, lastName, email, passwordDigest: encrypt(password) })
    .where(eq(users.id, id))
    .returning({ updatedId: users.id });

export const remove = (db: Db, id: number) => db.delete(users).where(eq(users.id, id)).returning();

/**
 * Проверяет данные формы. userId передаётся при редактировании:
 * email этого пользователя не считается занятым.
 */
export const validate = async (
  db: Db,
  data: Partial<UserInput>,
  { userId }: { userId?: number } = {},
): Promise<ValidationErrors> => {
  const result = buildSchema().safeParse(data);
  const fieldErrors: ValidationErrors = result.success
    ? {}
    : z.flattenError(result.error).fieldErrors;

  if (!fieldErrors.email) {
    const owner = await findByEmail(db, data.email ?? '');

    if (owner && owner.id !== userId) {
      fieldErrors.email = [i18next.t('validation.users.emailTaken')];
    }
  }

  return fieldErrors;
};
