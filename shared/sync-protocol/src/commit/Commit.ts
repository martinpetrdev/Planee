import type { SyncEntityType, SyncMutationType } from "@repo-shared/contracts";

export enum CommitType {
	Create = "create",
	Update = "update",
	Delete = "delete",
}

export class Commit {
	constructor(
		private readonly data: {
			seq: bigint;
			entityType: SyncEntityType;
			entityId: string;
			clientId: string | null;
			commitType: CommitType;
			args: Record<string, any>;
		},
	) {}

	public get seq() {
		return this.data.seq;
	}

	public get entityId() {
		return this.data.entityId;
	}

	public get type() {
		return this.data.commitType;
	}

	public get entityType() {
		return this.data.entityType;
	}

	public get clientId() {
		return this.data.clientId;
	}

	public get args() {
		return this.data.args;
	}
}
