import z from "zod";
import { type CreateTask, CreateTaskSchema } from "./CreateTask.schema.ts";

export const UpdateTaskSchema = CreateTaskSchema.extend({
	completedAt: z
		.nullable(z.iso.datetime())
		.optional()
		.describe("Accepted only via sync mutation, not API!"),
});

export type UpdateTask = z.infer<typeof UpdateTaskSchema>;
