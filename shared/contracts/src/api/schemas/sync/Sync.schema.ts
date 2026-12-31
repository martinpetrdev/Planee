import z from "zod";
import { SyncMutationType } from "../../../sync.ts";
import { CreateQuickNoteSchema } from "../quick-notes/CreateQuickNote.schema.ts";
import { UpdateQuickNoteSchema } from "../quick-notes/UpdateQuickNote.schema.ts";
import { CreateTaskSchema } from "../tasks/CreateTask.schema.ts";
import { UpdateTaskSchema } from "../tasks/UpdateTask.schema.ts";

const mutation = <T extends SyncMutationType, A extends z.ZodType>(
	type: T,
	args: A,
) =>
	z.object({
		id: z.number().int().positive(),
		baseSeq: z
			.string()
			.regex(/^\d+$/)
			.transform((s) => BigInt(s)),
		type: z.literal(type),
		args,
	});

export const SyncSchema = z.object({
	baseSeq: z
		.string()
		.regex(/^\d+$/)
		.transform((s) => BigInt(s)),
	clientId: z.ulid(),
	mutations: z
		.array(
			z.discriminatedUnion("type", [
				mutation(
					SyncMutationType.QuickNoteCreate,
					CreateQuickNoteSchema.extend({
						id: z.ulid(),
					}),
				),
				mutation(
					SyncMutationType.QuickNoteUpdate,
					UpdateQuickNoteSchema.extend({
						id: z.ulid(),
					}),
				),
				mutation(
					SyncMutationType.QuickNoteDelete,
					z.object({
						id: z.ulid(),
					}),
				),
				mutation(
					SyncMutationType.TaskCreate,
					CreateTaskSchema.extend({
						id: z.ulid(),
					}),
				),
				mutation(
					SyncMutationType.TaskUpdate,
					UpdateTaskSchema.extend({
						id: z.ulid(),
					}),
				),
				mutation(
					SyncMutationType.TaskDelete,
					z.object({
						id: z.ulid(),
					}),
				),
			]),
		)
		.max(100),
});

export type Sync = z.infer<typeof SyncSchema>;
