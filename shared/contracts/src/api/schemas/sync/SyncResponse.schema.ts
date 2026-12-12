import z from "zod";
import { PatchType, SyncEntityType } from "../../../sync.ts";

export const SyncResponseSchema = z.object({
	seq: z.bigint().transform((arg) => arg.toString()),
	lastMutationId: z.number().int(),
	patches: z.array(
		z.object({
			type: z.enum(PatchType),
			entityType: z.enum(SyncEntityType),
			entityId: z.ulid(),
			body: z.record(z.string(), z.any()),
		}),
	),
});

export type SyncResponse = z.infer<typeof SyncResponseSchema>;
