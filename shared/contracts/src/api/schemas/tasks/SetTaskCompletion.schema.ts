import z from "zod";

export const SetTaskCompletionSchema = z.object({
	completedAt: z.nullable(z.iso.datetime()),
});

export type SetTaskCompletion = z.infer<typeof SetTaskCompletionSchema>;
