import z from "zod";
import { TaskPriority } from "../../types/TaskPriority.ts";
import { dateTime } from "../codecs/dateTime.ts";
import { userId } from "../shared.ts";

export const TaskResponseSchema = z.object({
	id: z.ulid(),
	title: z.string(),
	dueDate: dateTime,
	expectedDurationSeconds: z.number(),
	priority: z.enum(TaskPriority),
	userId: userId,
	completedAt: z.nullable(dateTime),
	createdAt: dateTime,
	updatedAt: dateTime,
});

export type TaskResponse = z.infer<typeof TaskResponseSchema>;
