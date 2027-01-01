import z from "zod";
import { TaskPriority } from "../../types/TaskPriority.ts";
import { dateTime } from "../codecs/dateTime.ts";

export const CreateTaskSchema = z.object({
	title: z.string().min(1).max(256),
	dueDate: z.string(),
	expectedDurationSeconds: z.number().positive(),
	priority: z.enum(TaskPriority),
});

export type CreateTask = z.infer<typeof CreateTaskSchema>;
