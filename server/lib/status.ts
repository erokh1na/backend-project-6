import { asc, eq } from 'drizzle-orm';
import i18next from 'i18next';
import { z } from 'zod';
import type { Db } from '../db/index.ts';
import { statuses, type Status } from '../db/schemas/index.ts';

const buildSchema = () => {
  const messages = {
    required: i18next.t('validation.required'),
  };

  return z.object({
    name: z.string().min(1, { error: messages.required }),
  });
};

export type StatusInput = z.infer<ReturnType<typeof buildSchema>>;
export type ValidationErrors = Partial<Record<keyof StatusInput, string[]>>;

export const findByName = async (db: Db, name: string): Promise<Status | undefined> => {
  const [status] = await db.select().from(statuses).where(eq(statuses.name, name));
  return status;
};

export const findById = async (db: Db, id: number): Promise<Status | undefined> => {
  const [status] = await db.select().from(statuses).where(eq(statuses.id, id));
  return status;
};

export const findAll = (db: Db): Promise<Status[]> =>
  db.select().from(statuses).orderBy(asc(statuses.id));

export const create = (db: Db, input: StatusInput) => db.insert(statuses).values(input);

export const update = (db: Db, id: number, input: StatusInput) =>
  db
    .update(statuses)
    .set({ name: input.name, updatedAt: new Date() })
    .where(eq(statuses.id, id))
    .returning({ updatedId: statuses.id });

export const remove = (db: Db, id: number) =>
  db.delete(statuses).where(eq(statuses.id, id)).returning();

export const validate = async (
  db: Db,
  data: Partial<StatusInput>,
  { statusId }: { statusId?: number } = {},
): Promise<ValidationErrors> => {
  const result = buildSchema().safeParse(data);
  const fieldErrors: ValidationErrors = result.success
    ? {}
    : z.flattenError(result.error).fieldErrors;

  if (!fieldErrors.name) {
    const status = await findByName(db, data.name ?? '');

    if (status && status.id !== statusId) {
      fieldErrors.name = [i18next.t('validation.statuses.nameTaken')];
    }
  }

  return fieldErrors;
};
