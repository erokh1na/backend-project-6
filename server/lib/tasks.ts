import type { Db } from '../db/index.ts';
import { labelsToTasks, tasks } from '../db/schemas/index.ts';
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
    labels: z
      .union([z.string(), z.array(z.string())])
      .optional()
      .transform((v) => [v ?? []].flat().map(Number)),
  });
};

export type TasksInput = z.infer<ReturnType<typeof buildSchema>>;
export type ValidationErrors = Partial<Record<keyof TasksInput, string[]>>;
export type TasksFilters = {
  statusId?: string;
  executorId?: string;
  labelId?: string;
  isCreator?: string;
};

export const findAll = async (db: Db, filters: TasksFilters = {}, currentUserId: number) => {
  const { statusId, executorId, labelId, isCreator } = filters;

  return db.query.tasks.findMany({
    with: { status: true, creator: true, executor: true, labels: true },
    where: {
      ...(statusId ? { statusId: +statusId } : {}),
      ...(executorId ? { executorId: +executorId } : {}),
      ...(labelId ? { labels: { id: +labelId } } : {}),
      ...(isCreator ? { creatorId: currentUserId } : {}),
    },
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

export const create = async (db: Db, data: unknown, creatorId: number) => {
  const { labels, ...task } = buildSchema().parse(data);

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(tasks)
      .values({ ...task, creatorId })
      .returning({ id: tasks.id });

    if (labels.length > 0) {
      await tx
        .insert(labelsToTasks)
        .values(labels.map((labelId) => ({ taskId: created.id, labelId })));
    }

    return created;
  });
};

export const update = async (db: Db, id: number, data: unknown) => {
  const { labels, ...task } = buildSchema().parse(data);

  return db.transaction(async (tx) => {
    await tx
      .update(tasks)
      .set({
        name: task.name,
        description: task.description,
        statusId: task.statusId,
        executorId: task.executorId,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id));

    await tx.delete(labelsToTasks).where(eq(labelsToTasks.taskId, id));

    if (labels.length > 0) {
      await tx.insert(labelsToTasks).values(labels.map((labelId) => ({ taskId: id, labelId })));
    }
  });
};

export const remove = async (db: Db, id: number) => {
  return db.delete(tasks).where(eq(tasks.id, id)).returning();
};

export const validate = (data: Partial<TasksInput>): ValidationErrors => {
  const result = buildSchema().safeParse(data);
  return result.success ? {} : z.flattenError(result.error).fieldErrors;
};
