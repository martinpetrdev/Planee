import type { Patch } from "./Patch.ts";

export class PatchPack {
	constructor(
		private readonly data: {
			patches: Patch[];
			seq: bigint;
		},
	) {}

	public toJson() {
		return {
			seq: this.data.seq,
			patches: this.data.patches.map((patch) => patch.toJson()),
		};
	}
}
