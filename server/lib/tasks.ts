import type { Db } from '../db/index.ts';
import { tasks } from '../db/schemas/index.ts';
import { eq } from 'drizzle-orm';
import i18next from 'i18next';
import { z } from 'zod';

const buildSchema = () => {
  const messages = {
    required: i18next.t('validation.required'),
  };

  return z.object({
    name: z.string().min(1, { error: messages.required }),
    description: z.string().optional(),
    statusId: z.string().min(1, { error: messages.required }).transform(Number),
    executorId: z
      .string()
      .optional()
      .transform((v) => (v ? Number(v) : null)),
  });
};

export type TasksInput = z.infer<ReturnType<typeof buildSchema>>;
export type ValidationErrors = Partial<Record<keyof TasksInput, string[]>>;

export const findAll = async (db: Db) => {
  return db.query.tasks.findMany({
    with: { status: true, creator: true, executor: true, labels: true },
    orderBy: { id: 'asc' },
  });
};

export const findById = (db: Db, id: number) => {
  return db.query.tasks.findFirst({
    where: { id },
    with: { status: true, creator: true, executor: true, labels: true },
  });
};

export const findByName = (db: Db, name: string) => {
  return db.query.tasks.findFirst({
    where: { name },
    with: { status: true, creator: true, executor: true, labels: true },
  });
};

export const create = async (db: Db, input: TasksInput, creatorId: number) => {
  return db.insert(tasks).values({ ...input, creatorId });
};

export const update = async (db: Db, id: number, data: unknown) => {
  const input = buildSchema().parse(data);

  return db
    .update(tasks)
    .set({
      name: input.name,
      description: input.description,
      statusId: input.statusId,
      executorId: input.executorId,
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, id))
    .returning({ updatedId: tasks.id });
};

export const remove = async (db: Db, id: number) => {
  return db.delete(tasks).where(eq(tasks.id, id)).returning();
};

export const validate = (data: Partial<TasksInput>): ValidationErrors => {
  const result = buildSchema().safeParse(data);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};
