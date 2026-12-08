import i18next from 'i18next';
import { labels } from '../db/schemas/index.ts';
import type { Db } from '../db/index.ts';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';

const buildSchema = () => {
  const messages = {
    required: i18next.t('validation.required'),
  };

  return z.object({
    name: z.string().min(1, { error: messages.required }),
  });
};

export type LabelInput = z.infer<ReturnType<typeof buildSchema>>;
export type ValidationErrors = Partial<Record<keyof LabelInput, string[]>>;

export const findAll = async (db: Db) => {
  return db.select().from(labels).orderBy(asc(labels.id));
};

export const findById = async (db: Db, id: number) => {
  const [label] = await db.select().from(labels).where(eq(labels.id, id));
  return label;
};

export const findByName = async (db: Db, name: string) => {
  const [label] = await db.select().from(labels).where(eq(labels.name, name));
  return label;
};

export const create = async (db: Db, input: LabelInput) => {
  return db.insert(labels).values(input);
};

export const update = async (db: Db, id: number, input: LabelInput) => {
  return db
    .update(labels)
    .set({ name: input.name, updatedAt: new Date() })
    .where(eq(labels.id, id))
    .returning({ updatedId: labels.id });
};

export const remove = async (db: Db, id: number) => {
  return db.delete(labels).where(eq(labels.id, id)).returning();
};

export const validate = async (
  db: Db,
  data: Partial<LabelInput>,
  { labelId }: { labelId?: number } = {},
): Promise<ValidationErrors> => {
  const result = buildSchema().safeParse(data);
  const fieldErrors: ValidationErrors = result.success
    ? {}
    : z.flattenError(result.error).fieldErrors;

  if (!fieldErrors.name) {
    const label = await findByName(db, data.name ?? '');

    if (label && label.id !== labelId) {
      fieldErrors.name = [i18next.t('validation.statuses.nameTaken')];
    }
  }

  return fieldErrors;
};
