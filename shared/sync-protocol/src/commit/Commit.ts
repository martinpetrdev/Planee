import type { SyncEntityType, SyncMutationType } from "@repo-shared/contracts";

export class Commit {
	constructor(
		private readonly data: {
			seq: bigint;
			entityType: SyncEntityType;
			entityId: string;
			clientId: string | null;
			mutationType: SyncMutationType;
			args: Record<string, any>;
		},
	) {}
}
