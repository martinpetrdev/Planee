import { PatchType, type SyncEntityType } from "@repo-shared/contracts";

export { PatchType };

export class Patch {
	constructor(
		private readonly data: {
			entityType: SyncEntityType;
			entityId: string;
			clientId: string | null;
			type: PatchType;
			body: Record<string, any>;
		},
	) {}

	public toJson() {
		return {
			type: this.data.type,
			entityType: this.data.entityType,
			entityId: this.data.entityId,
			clientId: this.data.clientId,
			body: this.data.body,
		};
	}
}
