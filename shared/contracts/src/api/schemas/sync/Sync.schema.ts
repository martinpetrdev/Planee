import z from "zod";

export const SyncSchema = z.object({
	baseSeq: z.string().transform((s) => BigInt(s)),
	// TODO: add own diff
});

export type Sync = z.infer<typeof SyncSchema>;
