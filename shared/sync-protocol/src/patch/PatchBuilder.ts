import type { Commit } from "../commit/Commit.ts";
import { PatchPack } from "./PatchPack.ts";

export class PatchBuilder {
	constructor(private readonly commits: Commit[]) {}

	public generate() {
		const pack = new PatchPack({
			patches: [],
			seq: 1n,
		});

		return pack.toJson();
	}
}
